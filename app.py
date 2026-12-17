import json
import math
import os
import secrets
import threading
import time
import urllib.request
from datetime import datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
from flask import Flask, jsonify, redirect, render_template, request, session
from werkzeug.security import check_password_hash, generate_password_hash
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

# Load secret keys, database URL, admin passcode, and wallet defaults from .env
load_dotenv(override=True)

# Initialize Flask app and session secret key
app = Flask(__name__)
app.secret_key = os.getenv("SECRET_KEY", "veltrix-secret-key-change-me")

# Centralize network names, symbols, display precision, and offline prices for all rate calculations.
CRYPTO_NETWORKS = {
    "USDT (TRC20)": {"symbol": "USDT", "coingecko_id": "tether", "decimals": 2, "fallback_price": 1.00},
    "Bitcoin (BTC)": {"symbol": "BTC", "coingecko_id": "bitcoin", "decimals": 8, "fallback_price": 95000.00},
    "Ethereum (ERC20)": {"symbol": "ETH", "coingecko_id": "ethereum", "decimals": 6, "fallback_price": 3200.00},
}
CRYPTO_RATE_CACHE_SECONDS = 60
crypto_rate_cache = {"expires_at": 0.0, "rates": None}
crypto_rate_cache_lock = threading.Lock()


def get_crypto_rates():
    """Return cached USD crypto rates, falling back safely if the public API is unavailable."""
    now = time.monotonic()
    with crypto_rate_cache_lock:
        if crypto_rate_cache["rates"] is not None and now < crypto_rate_cache["expires_at"]:
            return dict(crypto_rate_cache["rates"])

        fallback_rates = {
            network: details["fallback_price"]
            for network, details in CRYPTO_NETWORKS.items()
        }
        url = (
            "https://api.coingecko.com/api/v3/simple/price"
            "?ids=tether,bitcoin,ethereum&vs_currencies=usd"
        )
        try:
            api_request = urllib.request.Request(
                url,
                headers={"User-Agent": "VeltrixCapital/1.0"},
            )
            with urllib.request.urlopen(api_request, timeout=3) as response:
                payload = json.loads(response.read().decode("utf-8"))

            rates = {}
            for network, details in CRYPTO_NETWORKS.items():
                price = float(payload[details["coingecko_id"]]["usd"])
                if not math.isfinite(price) or price <= 0:
                    raise ValueError(f"Invalid USD price returned for {details['symbol']}.")
                rates[network] = price
        except Exception as error:
            # Log API failures while serving stable fallback rates to keep deposit entry usable offline.
            app.logger.warning("Unable to fetch live crypto rates; using fallback rates: %s", error)
            rates = fallback_rates

        crypto_rate_cache["rates"] = rates
        crypto_rate_cache["expires_at"] = time.monotonic() + CRYPTO_RATE_CACHE_SECONDS
        return dict(rates)


# Connect to PostgreSQL database using DATABASE_URL
def get_db():
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        raise RuntimeError("DATABASE_URL is not set in .env")
    return psycopg2.connect(db_url, cursor_factory=RealDictCursor)


# Create all required database tables and seed default platform deposit wallets
def init_db():
    conn = get_db()
    try:
        with conn.cursor() as cur:
            # Stores investor accounts, balances, plan tier, and password reset info
            cur.execute("""
                CREATE TABLE IF NOT EXISTS users (
                    id SERIAL PRIMARY KEY,
                    full_name VARCHAR(120) NOT NULL,
                    email VARCHAR(160) UNIQUE NOT NULL,
                    password_hash TEXT NOT NULL,
                    country VARCHAR(80) DEFAULT 'Global',
                    phone VARCHAR(40) DEFAULT '',
                    default_wallet VARCHAR(200) DEFAULT '',
                    available_balance NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
                    total_invested NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
                    accumulated_profit NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
                    active_tier VARCHAR(20) NOT NULL DEFAULT 'None',
                    daily_rate NUMERIC(6, 4) NOT NULL DEFAULT 0.0000,
                    lock_days INTEGER NOT NULL DEFAULT 0,
                    reset_code VARCHAR(10),
                    reset_expiry TIMESTAMP,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # Stores user deposits, uploaded receipts, approval status, and withdrawal unlock date
            cur.execute("""
                CREATE TABLE IF NOT EXISTS deposits (
                    id SERIAL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    amount NUMERIC(12, 2) NOT NULL,
                    tier_name VARCHAR(20) NOT NULL,
                    daily_rate NUMERIC(6, 4) NOT NULL,
                    lock_days INTEGER NOT NULL,
                    crypto_network VARCHAR(40) NOT NULL,
                    crypto_amount NUMERIC(30, 12),
                    crypto_symbol VARCHAR(12),
                    tx_reference VARCHAR(180) NOT NULL,
                    receipt_filename VARCHAR(180) NOT NULL,
                    receipt_data TEXT NOT NULL,
                    status VARCHAR(20) NOT NULL DEFAULT 'Pending',
                    approved_at TIMESTAMP,
                    unlock_at TIMESTAMP,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # Migrate existing deposit tables without disturbing previously stored receipt records.
            cur.execute("ALTER TABLE deposits ADD COLUMN IF NOT EXISTS crypto_amount NUMERIC(30, 12);")
            cur.execute("ALTER TABLE deposits ADD COLUMN IF NOT EXISTS crypto_symbol VARCHAR(12);")
            # Ensure older databases also gain the exact approval timestamp used for live profit accrual.
            cur.execute("ALTER TABLE deposits ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP;")

            # Backfill legacy approved rows safely: created_at is the nearest reliable
            # timestamp available for deposits approved before approval tracking existed.
            cur.execute("""
                UPDATE deposits
                SET approved_at = created_at
                WHERE status = 'Approved' AND approved_at IS NULL;
            """)
            # Every tier uses the same full 30-day withdrawal lock from approval.
            cur.execute("UPDATE deposits SET lock_days = 30 WHERE lock_days IS DISTINCT FROM 30;")
            cur.execute("""
                UPDATE users
                SET lock_days = 30
                WHERE lock_days > 0
                   OR EXISTS (
                       SELECT 1 FROM deposits
                       WHERE deposits.user_id = users.id AND deposits.status = 'Approved'
                   );
            """)
            cur.execute("""
                UPDATE deposits
                SET unlock_at = approved_at + INTERVAL '30 days'
                WHERE status = 'Approved' AND approved_at IS NOT NULL
                  AND unlock_at IS DISTINCT FROM approved_at + INTERVAL '30 days';
            """)

            # Stores investor profit withdrawal requests
            cur.execute("""
                CREATE TABLE IF NOT EXISTS withdrawals (
                    id SERIAL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    deposit_id INTEGER REFERENCES deposits(id) ON DELETE SET NULL,
                    amount NUMERIC(12, 2) NOT NULL,
                    wallet_address VARCHAR(200) NOT NULL,
                    status VARCHAR(20) NOT NULL DEFAULT 'Pending',
                    reviewed_at TIMESTAMP,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                );
            """)
            # Preserve older requests while associating new ones with an approved plan.
            cur.execute("ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS deposit_id INTEGER REFERENCES deposits(id) ON DELETE SET NULL;")
            cur.execute("ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP;")

            # Stores persistent alerts/notifications shown on the investor dashboard
            cur.execute("""
                CREATE TABLE IF NOT EXISTS notifications (
                    id SERIAL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    title VARCHAR(140) NOT NULL,
                    message TEXT NOT NULL,
                    is_read BOOLEAN NOT NULL DEFAULT FALSE,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # Persist investor/support replies as one ordered conversation per investor.
            cur.execute("""
                CREATE TABLE IF NOT EXISTS support_messages (
                    id SERIAL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    sender_role VARCHAR(16) NOT NULL CHECK (sender_role IN ('investor', 'admin')),
                    message TEXT NOT NULL,
                    is_read BOOLEAN NOT NULL DEFAULT FALSE,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                );
            """)
            # Add read state to existing conversations without discarding their history.
            cur.execute("""
                ALTER TABLE support_messages
                ADD COLUMN IF NOT EXISTS is_read BOOLEAN NOT NULL DEFAULT FALSE;
            """)
            cur.execute("""
                CREATE INDEX IF NOT EXISTS idx_support_messages_user_created
                ON support_messages (user_id, created_at);
            """)
            cur.execute("""
                CREATE INDEX IF NOT EXISTS idx_support_messages_unread
                ON support_messages (user_id, sender_role, is_read);
            """)

            # Stores receiving crypto wallet addresses shown to investors when depositing
            cur.execute("""
                CREATE TABLE IF NOT EXISTS platform_wallets (
                    network_key VARCHAR(40) PRIMARY KEY,
                    wallet_address TEXT NOT NULL
                );
            """)

            # Seed default wallet addresses if they do not exist yet
            default_wallets = {
                "USDT (TRC20)": os.getenv("USDT_TRC20_ADDRESS", "TYourUSDTTRC20DepositAddressHere"),
                "Bitcoin (BTC)": os.getenv("BTC_ADDRESS", "bc1qYourBitcoinDepositAddressHere"),
                "Ethereum (ERC20)": os.getenv("ETH_ADDRESS", "0xYourEthereumDepositAddressHere"),
            }
            for net, addr in default_wallets.items():
                cur.execute("""
                    INSERT INTO platform_wallets (network_key, wallet_address)
                    VALUES (%s, %s)
                    ON CONFLICT (network_key) DO NOTHING;
                """, (net, addr))
        conn.commit()
    finally:
        conn.close()


# Helper function to insert an alert notification for a specific user
def create_alert(cur, user_id, title, message):
    cur.execute("""
        INSERT INTO notifications (user_id, title, message)
        VALUES (%s, %s, %s);
    """, (user_id, title, message))


# Accrue profit only for fully completed 24-hour periods from the exact approval timestamp.
def calculate_accrued_profit(deposits, now=None):
    now_utc = now or datetime.now(timezone.utc)
    if now_utc.tzinfo is None:
        now_utc = now_utc.replace(tzinfo=timezone.utc)
    else:
        now_utc = now_utc.astimezone(timezone.utc)
    total = Decimal("0.00")
    timing = []

    for deposit in deposits:
        if deposit.get("status") != "Approved":
            continue

        approved_at = deposit.get("approved_at")
        if approved_at is None:
            approved_at = deposit.get("created_at")
        if not isinstance(approved_at, datetime):
            continue

        if approved_at.tzinfo is None:
            approved_at_utc = approved_at.replace(tzinfo=timezone.utc)
        else:
            approved_at_utc = approved_at.astimezone(timezone.utc)
        completed_days = max(
            0,
            int((now_utc - approved_at_utc).total_seconds() // 86400),
        )
        amount = Decimal(str(deposit.get("amount") or "0"))
        daily_rate = Decimal(str(deposit.get("daily_rate") or "0"))
        accrued = amount * daily_rate * Decimal(completed_days)
        accrued = accrued.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        total += accrued

        deposit["accrued_profit"] = float(accrued)
        deposit["approved_at"] = approved_at_utc.isoformat().replace("+00:00", "Z")
        if not deposit.get("unlock_at") and deposit.get("lock_days") is not None:
            deposit["unlock_at"] = approved_at_utc + timedelta(days=int(deposit["lock_days"]))
        timing.append(approved_at_utc.replace(tzinfo=None))

    total = total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    return float(total), timing


def dashboard_timestamp(value):
    """Serialize database timestamps as UTC ISO strings for consistent browser parsing."""
    if not isinstance(value, datetime):
        return value
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    else:
        value = value.astimezone(timezone.utc)
    return value.isoformat().replace("+00:00", "Z")


def dashboard_number(value):
    """Keep dashboard balance fields numeric and finite even if legacy rows are malformed."""
    try:
        number = float(value)
    except (TypeError, ValueError, OverflowError):
        return 0.0
    return number if math.isfinite(number) else 0.0


def empty_dashboard_payload():
    """Provide one complete, safe response shape for signed-out and database-error cases."""
    now_utc = datetime.now(timezone.utc)
    return {
        "user": None,
        "balances": {
            "available_balance": 0.0,
            "total_invested": 0.0,
            "accumulated_profit": 0.0,
        },
        "wallets": {},
        "deposits": [],
        "withdrawals": [],
        "notifications": [],
        "profit": {
            "live_accrued_profit": 0.0,
            "earliest_approved_at": None,
            "latest_approved_at": None,
            "calculated_at": dashboard_timestamp(now_utc),
            "method": "daily_rate * approved_amount * completed_24_hour_periods",
        },
        "error": None,
    }


# Determine plan tier and daily ROI rate; all tiers now share one 30-day lock.
def classify_tier(amount: Decimal):
    if amount >= Decimal("2000.00"):
        return ("VIP", Decimal("0.1000"), 30)
    if amount >= Decimal("500.00"):
        return ("Pro", Decimal("0.0800"), 30)
    return ("Standard", Decimal("0.0625"), 30)


# Resolve investor actions only against the account authenticated in this session.
def get_current_user(cur):
    user_id = session.get("user_id")
    if not user_id:
        return None
    cur.execute("SELECT * FROM users WHERE id = %s;", (user_id,))
    return cur.fetchone()


# Helper to verify admin passcode from request header or JSON body
def verify_admin(req):
    expected = os.getenv("ADMIN_PASSCODE", "055012").strip()
    provided = req.headers.get("X-Admin-Passcode") or (req.get_json(silent=True) or {}).get("passcode")
    # Trim both values so whitespace in an environment setting or submitted passcode does not lock out the admin.
    return isinstance(provided, str) and provided.strip() == expected


def fetch_admin_support_conversations(cur):
    """Fetch one latest message and the unread investor count for every support thread."""
    cur.execute("""
        WITH latest_messages AS (
            SELECT DISTINCT ON (user_id)
                   user_id, message AS last_message, created_at AS last_message_at
            FROM support_messages
            ORDER BY user_id, created_at DESC, id DESC
        ),
        unread_messages AS (
            SELECT user_id, COUNT(*) AS unread_count
            FROM support_messages
            WHERE sender_role = 'investor' AND is_read = FALSE
            GROUP BY user_id
        )
        SELECT u.id AS user_id, u.full_name, u.email,
               latest_messages.last_message, latest_messages.last_message_at,
               COALESCE(unread_messages.unread_count, 0) AS unread_count
        FROM latest_messages
        JOIN users u ON u.id = latest_messages.user_id
        LEFT JOIN unread_messages ON unread_messages.user_id = u.id
        WHERE EXISTS (
            SELECT 1
            FROM support_messages investor_messages
            WHERE investor_messages.user_id = u.id
              AND investor_messages.sender_role = 'investor'
        )
        ORDER BY latest_messages.last_message_at DESC, u.id DESC;
    """)
    conversations = cur.fetchall()
    for conversation in conversations:
        conversation["last_message_at"] = dashboard_timestamp(
            conversation.get("last_message_at")
        )
    return conversations


# ==========================================
# HTML PAGE & STATIC ASSET ROUTES
# ==========================================
# Keep uptime checks independent from database availability and connection startup.
@app.route("/health", methods=["GET", "HEAD"])
def health():
    return "OK", 200


# Serve the homepage at both the site root and /index.html, as linked by the templates.
@app.route("/index.html")
@app.route("/")
def index():
    return render_template("index.html")


@app.route("/register.html")
def register():
    return render_template("register.html")


@app.route("/login.html")
def login():
    return render_template("login.html")


@app.route("/forgot-password.html")
def forgot_password():
    return render_template("forgot-password.html")


@app.route("/dashboard.html")
def dashboard():
    return render_template("dashboard.html")


@app.route("/logout")
def logout():
    # Clear the authenticated session before sending the visitor to the login page.
    session.clear()
    return redirect("/login.html")


@app.route("/admin.html")
def admin():
    return render_template("admin.html")


# Serve style.css and script.js from the static folder so HTML links work
@app.route("/style.css")
def serve_css():
    return app.send_static_file("style.css")


@app.route("/script.js")
def serve_js():
    return app.send_static_file("script.js")


# ==========================================
# AUTHENTICATION & PASSWORD RESET API ROUTES
# ==========================================

# Register a new investor account
@app.route("/api/register", methods=["POST"])
def api_register():
    data = request.get_json(force=True)
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip()
    password = data.get("password") or ""
    # Accept free-text countries after trimming, while respecting the users.country column width.
    raw_country = data.get("country", "Global")
    if not isinstance(raw_country, str):
        return jsonify({"error": "Enter a valid country."}), 400
    country = raw_country.strip()

    if not full_name or not email or not phone or len(password) < 6:
        return jsonify({"error": "Name, email, phone number, and at least 6-character password are required."}), 400
    if not country:
        return jsonify({"error": "Country is required."}), 400
    if len(country) > 80:
        return jsonify({"error": "Country must be 80 characters or fewer."}), 400

    conn = get_db()
    try:
        with conn.cursor() as cur:
            # Prevent duplicate email and phone registrations before inserting the account.
            cur.execute("SELECT id FROM users WHERE email = %s;", (email,))
            if cur.fetchone():
                return jsonify({"error": "Email is already registered."}), 409

            cur.execute("SELECT id FROM users WHERE phone = %s;", (phone,))
            if cur.fetchone():
                return jsonify({"error": "Phone number is already registered."}), 409

            # Hash password before saving to database
            pw_hash = generate_password_hash(password)
            cur.execute("""
                INSERT INTO users (full_name, email, phone, password_hash, country)
                VALUES (%s, %s, %s, %s, %s)
                RETURNING id, full_name, email, phone, country;
            """, (full_name, email, phone, pw_hash, country))
            user = cur.fetchone()
            create_alert(cur, user["id"], "Welcome to Veltrix Capital", "Account created. Minimum deposit is $100.")
        conn.commit()
        session["user_id"] = user["id"]
        return jsonify({"message": "Account created.", "user": user}), 201
    finally:
        conn.close()


# Sign in an existing investor
@app.route("/api/login", methods=["POST"])
def api_login():
    data = request.get_json(force=True)
    identifier = (data.get("identifier") or data.get("email") or "").strip()
    password = data.get("password") or ""

    conn = get_db()
    try:
        with conn.cursor() as cur:
            # The same sign-in field accepts either an email address or the registered phone.
            cur.execute("""
                SELECT * FROM users
                WHERE LOWER(email) = LOWER(%s) OR phone = %s
                LIMIT 1;
            """, (identifier, identifier))
            user = cur.fetchone()
            if not user or not check_password_hash(user["password_hash"], password):
                return jsonify({"error": "Invalid email or password."}), 401
        session["user_id"] = user["id"]
        return jsonify({"message": "Logged in.", "user_id": user["id"]})
    finally:
        conn.close()


# Generate a temporary 6-digit password reset code for a registered email or phone.
@app.route("/api/forgot-password/request", methods=["POST"])
def api_forgot_request():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Choose email or phone and enter your registered contact."}), 400
    raw_method = data.get("method")
    method = raw_method.strip().lower() if isinstance(raw_method, str) else ""
    raw_identifier = data.get("identifier") or data.get("email") or data.get("phone") or ""
    identifier = raw_identifier.strip() if isinstance(raw_identifier, str) else ""
    if not method:
        method = "phone" if data.get("phone") else "email"
    if method not in {"email", "phone"} or not identifier:
        return jsonify({"error": "Choose email or phone and enter your registered contact."}), 400

    code = f"{secrets.randbelow(900000) + 100000}"
    expiry = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(minutes=20)

    conn = get_db()
    try:
        with conn.cursor() as cur:
            if method == "email":
                cur.execute("SELECT id FROM users WHERE LOWER(email) = LOWER(%s);", (identifier.lower(),))
            else:
                cur.execute("SELECT id FROM users WHERE phone = %s;", (identifier,))
            user = cur.fetchone()
            if not user:
                return jsonify({"error": f"No account found with that {method}."}), 404

            cur.execute("""
                UPDATE users
                SET reset_code = %s, reset_expiry = %s
                WHERE id = %s;
            """, (code, expiry, user["id"]))
        conn.commit()
        if method == "phone":
            return jsonify({
                "message": "SMS delivery is not configured; use the demo code below.",
                "channel": "phone",
                "delivery_status": "demo",
                "preview_code": code,
            })
        return jsonify({
            "message": "Email delivery is not configured; use the demo code below.",
            "channel": "email",
            "delivery_status": "demo",
            "preview_code": code,
        })
    finally:
        conn.close()


# Verify a stored reset code by email or phone, then consume it while changing the password.
@app.route("/api/forgot-password/reset", methods=["POST"])
def api_forgot_reset():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Enter your registered contact, reset code, and new password."}), 400
    raw_method = data.get("method")
    method = raw_method.strip().lower() if isinstance(raw_method, str) else ""
    raw_identifier = data.get("identifier") or data.get("email") or data.get("phone") or ""
    identifier = raw_identifier.strip() if isinstance(raw_identifier, str) else ""
    raw_code = data.get("code")
    code = raw_code.strip() if isinstance(raw_code, str) else ""
    new_password = data.get("new_password")
    if not method:
        method = "phone" if data.get("phone") else "email"

    if method not in {"email", "phone"} or not identifier:
        return jsonify({"error": "Choose email or phone and enter the registered contact."}), 400
    if not code.isdigit() or len(code) != 6:
        return jsonify({"error": "Enter the 6-digit reset code."}), 400
    if not isinstance(new_password, str) or len(new_password) < 6:
        return jsonify({"error": "New password must be at least 6 characters."}), 400

    conn = get_db()
    try:
        with conn.cursor() as cur:
            if method == "email":
                cur.execute(
                    "SELECT id, reset_code, reset_expiry FROM users WHERE LOWER(email) = LOWER(%s);",
                    (identifier.lower(),),
                )
            else:
                cur.execute(
                    "SELECT id, reset_code, reset_expiry FROM users WHERE phone = %s;",
                    (identifier,),
                )
            user = cur.fetchone()
            if not user or user["reset_code"] != code:
                return jsonify({"error": "Invalid reset code."}), 400
            now_utc = datetime.now(timezone.utc).replace(tzinfo=None)
            if not user["reset_expiry"] or now_utc >= user["reset_expiry"]:
                return jsonify({"error": "Reset code has expired."}), 400

            cur.execute("""
                UPDATE users
                SET password_hash = %s, reset_code = NULL, reset_expiry = NULL
                WHERE id = %s;
            """, (generate_password_hash(new_password), user["id"]))
            create_alert(cur, user["id"], "Password Changed", "Your account password was updated.")
        conn.commit()
        return jsonify({"message": "Password updated successfully."})
    finally:
        conn.close()


# ==========================================
# INVESTOR DASHBOARD, DEPOSITS & WITHDRAWALS
# ==========================================

# Return cached live USD prices or safe fallback values for all supported deposit networks.
@app.route("/api/crypto-rates", methods=["GET"])
def api_crypto_rates():
    return jsonify({"rates": get_crypto_rates()})


# Fetch a complete dashboard snapshot with safe defaults when the session or database is unavailable.
@app.route("/api/dashboard", methods=["GET"])
def api_dashboard():
    payload = empty_dashboard_payload()
    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cur:
            user_id = session.get("user_id")
            if user_id:
                cur.execute("SELECT * FROM users WHERE id = %s;", (user_id,))
                user = cur.fetchone()
            else:
                user = None

            cur.execute("SELECT network_key, wallet_address FROM platform_wallets;")
            payload["wallets"] = {
                row["network_key"]: row["wallet_address"]
                for row in cur.fetchall()
            }

            if not user:
                return jsonify(payload)

            cur.execute("""
                SELECT id, amount, tier_name, daily_rate, lock_days, crypto_network,
                       crypto_amount, crypto_symbol, tx_reference, receipt_filename,
                       status, approved_at, unlock_at, created_at
                FROM deposits
                WHERE user_id = %s
                ORDER BY created_at DESC;
            """, (user["id"],))
            deposits = cur.fetchall()

            # Use one UTC instant for both the discrete accrual calculation and the response.
            now_utc = datetime.now(timezone.utc)
            live_accrued_profit, approval_times = calculate_accrued_profit(deposits, now_utc)
            for deposit in deposits:
                deposit["amount"] = dashboard_number(deposit.get("amount"))
                deposit["daily_rate"] = dashboard_number(deposit.get("daily_rate"))
                deposit["accrued_profit"] = dashboard_number(deposit.get("accrued_profit"))
                deposit["lock_days"] = int(dashboard_number(deposit.get("lock_days")))
                for field in ("approved_at", "unlock_at", "created_at"):
                    deposit[field] = dashboard_timestamp(deposit.get(field))

            cur.execute("""
                SELECT id, title, message, is_read, created_at
                FROM notifications
                WHERE user_id = %s
                ORDER BY created_at DESC;
            """, (user["id"],))
            notifications = cur.fetchall()
            for notification in notifications:
                notification["created_at"] = dashboard_timestamp(notification.get("created_at"))

            cur.execute("""
                SELECT id, deposit_id, amount, wallet_address, status, created_at
                FROM withdrawals
                WHERE user_id = %s
                ORDER BY created_at DESC;
            """, (user["id"],))
            withdrawals = cur.fetchall()
            for withdrawal in withdrawals:
                withdrawal["amount"] = dashboard_number(withdrawal.get("amount"))
                withdrawal["created_at"] = dashboard_timestamp(withdrawal.get("created_at"))

            # Exclude credentials and normalize all account amounts to finite JSON numbers.
            user.pop("password_hash", None)
            balance_fields = ("available_balance", "total_invested", "accumulated_profit")
            for field in balance_fields:
                user[field] = dashboard_number(user.get(field))
            user["daily_rate"] = dashboard_number(user.get("daily_rate"))
            user["lock_days"] = int(dashboard_number(user.get("lock_days")))
            user["created_at"] = dashboard_timestamp(user.get("created_at"))
            payload["user"] = user
            payload["balances"] = {
                field: user[field]
                for field in balance_fields
            }
            payload["deposits"] = deposits
            payload["withdrawals"] = withdrawals
            payload["notifications"] = notifications
            payload["profit"] = {
                "live_accrued_profit": live_accrued_profit,
                "earliest_approved_at": dashboard_timestamp(min(approval_times)) if approval_times else None,
                "latest_approved_at": dashboard_timestamp(max(approval_times)) if approval_times else None,
                "calculated_at": dashboard_timestamp(now_utc),
                "method": "daily_rate * approved_amount * completed_24_hour_periods",
            }
            return jsonify(payload)
    except Exception:
        # Return a whole, machine-readable default payload; never expose a partial database snapshot.
        app.logger.exception("Unable to load dashboard data.")
        payload = empty_dashboard_payload()
        payload["error"] = "Dashboard data is temporarily unavailable."
        return jsonify(payload), 503
    finally:
        if conn is not None:
            try:
                conn.close()
            except Exception:
                app.logger.exception("Unable to close dashboard database connection.")


# Return only the signed-in investor's messages and accept their next live-chat message.
@app.route("/api/support/messages", methods=["GET", "POST"])
def api_support_messages():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "Sign in to use live support chat."}), 401

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id FROM users WHERE id = %s;", (user_id,))
            if not cur.fetchone():
                return jsonify({"error": "Investor account not found."}), 404

            if request.method == "POST":
                data = request.get_json(silent=True)
                message = data.get("message") if isinstance(data, dict) else None
                if not isinstance(message, str) or not message.strip() or len(message.strip()) > 4000:
                    return jsonify({"error": "Enter a message between 1 and 4,000 characters."}), 400
                cur.execute("""
                    INSERT INTO support_messages (user_id, sender_role, message, is_read)
                    VALUES (%s, 'investor', %s, FALSE)
                    RETURNING id, sender_role, message, is_read, created_at;
                """, (user_id, message.strip()))
                saved_message = cur.fetchone()
                conn.commit()
                saved_message["created_at"] = dashboard_timestamp(saved_message.get("created_at"))
                return jsonify({"message": saved_message}), 201

            cur.execute("""
                UPDATE support_messages
                SET is_read = TRUE
                WHERE user_id = %s AND sender_role = 'admin' AND is_read = FALSE;
            """, (user_id,))
            conn.commit()
            cur.execute("""
                SELECT id, sender_role, message, is_read, created_at
                FROM support_messages
                WHERE user_id = %s
                ORDER BY created_at ASC, id ASC;
            """, (user_id,))
            messages = cur.fetchall()
            for message in messages:
                message["created_at"] = dashboard_timestamp(message.get("created_at"))
            return jsonify({"messages": messages})
    finally:
        conn.close()


# Persist the current investor's read state when alerts are opened or explicitly cleared.
@app.route("/api/notifications/read-all", methods=["POST"])
def api_mark_notifications_read():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "Sign in to update alerts."}), 401

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                UPDATE notifications
                SET is_read = TRUE
                WHERE user_id = %s AND is_read = FALSE
                RETURNING id;
            """, (user_id,))
            updated_count = len(cur.fetchall())
        conn.commit()
        return jsonify({"message": "All alerts marked as read.", "updated_count": updated_count})
    finally:
        conn.close()


# Let investors persist a single alert's read state without affecting other notifications.
@app.route("/api/notifications/<int:notification_id>/read", methods=["POST"])
def api_mark_notification_read(notification_id: int):
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "Sign in to update alerts."}), 401

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                UPDATE notifications
                SET is_read = TRUE
                WHERE id = %s AND user_id = %s
                RETURNING id;
            """, (notification_id, user_id))
            notification = cur.fetchone()
            if not notification:
                return jsonify({"error": "Alert not found."}), 404
        conn.commit()
        return jsonify({"message": "Alert marked as read.", "notification_id": notification_id})
    finally:
        conn.close()


# Submit a new deposit ($100 minimum) with transaction receipt image data
@app.route("/api/deposits", methods=["POST"])
def api_create_deposit():
    data = request.get_json(force=True)
    try:
        amount = Decimal(str(data.get("amount", "0")))
    except Exception:
        return jsonify({"error": "Invalid deposit amount."}), 400

    # Enforce $100 minimum deposit
    if not amount.is_finite() or amount < Decimal("100.00"):
        return jsonify({"error": "Minimum deposit is $100."}), 400

    network = data.get("crypto_network") or "USDT (TRC20)"
    if not isinstance(network, str) or network.strip() not in CRYPTO_NETWORKS:
        return jsonify({"error": "Select a supported deposit network."}), 400
    network = network.strip()
    network_details = CRYPTO_NETWORKS[network]
    crypto_symbol = network_details["symbol"]
    crypto_precision = int(network_details["decimals"])
    submitted_crypto_amount = data.get("crypto_amount")
    submitted_crypto_symbol = data.get("crypto_symbol")

    # Preserve the amount shown to the investor; older clients are calculated server-side.
    if submitted_crypto_amount is None and submitted_crypto_symbol is None:
        current_rate = Decimal(str(get_crypto_rates()[network]))
        crypto_amount = amount / current_rate
    else:
        if submitted_crypto_amount is None or submitted_crypto_symbol != crypto_symbol:
            return jsonify({"error": "Crypto amount and symbol must match the selected network."}), 400
        try:
            crypto_amount = Decimal(str(submitted_crypto_amount))
        except Exception:
            return jsonify({"error": "Invalid crypto amount."}), 400
        if not crypto_amount.is_finite() or crypto_amount <= 0:
            return jsonify({"error": "Invalid crypto amount."}), 400

    crypto_quantizer = Decimal("1").scaleb(-crypto_precision)
    crypto_amount = crypto_amount.quantize(crypto_quantizer, rounding=ROUND_HALF_UP)
    if crypto_amount <= 0:
        return jsonify({"error": "Crypto amount is too small for the selected network."}), 400

    tx_ref = (data.get("tx_reference") or "").strip()
    receipt_filename = (data.get("receipt_filename") or "receipt.png").strip()
    receipt_data = data.get("receipt_data") or ""

    if not tx_ref or not receipt_data:
        return jsonify({"error": "Transaction reference and receipt image are required."}), 400

    tier_name, daily_rate, lock_days = classify_tier(amount)

    conn = get_db()
    try:
        with conn.cursor() as cur:
            user = get_current_user(cur)
            if not user:
                return jsonify({"error": "Please sign in before submitting a deposit."}), 401

            cur.execute("""
                INSERT INTO deposits (
                    user_id, amount, tier_name, daily_rate, lock_days,
                    crypto_network, crypto_amount, crypto_symbol, tx_reference,
                    receipt_filename, receipt_data
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id, status, crypto_amount, crypto_symbol;
            """, (
                user["id"], amount, tier_name, daily_rate, lock_days,
                network, crypto_amount, crypto_symbol, tx_ref, receipt_filename, receipt_data,
            ))
            dep = cur.fetchone()
            create_alert(
                cur,
                user["id"],
                "Deposit Receipt Submitted",
                f"${amount} ({crypto_amount:.{crypto_precision}f} {crypto_symbol}, {tier_name}) receipt submitted and awaiting admin review.",
            )
        conn.commit()
        return jsonify({"message": "Deposit and receipt submitted.", "deposit": dep}), 201
    finally:
        conn.close()


# Queue a plan-specific withdrawal for admin approval after its 30-day lock expires.
@app.route("/api/withdrawals", methods=["POST"])
def api_withdraw():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "Sign in to request a withdrawal."}), 401

    data = request.get_json(force=True)
    try:
        amount = Decimal(str(data.get("amount", "0"))).quantize(
            Decimal("0.01"),
            rounding=ROUND_HALF_UP,
        )
    except Exception:
        return jsonify({"error": "Invalid withdrawal amount."}), 400

    wallet_address = (data.get("wallet_address") or "").strip()
    try:
        deposit_id = int(data.get("deposit_id"))
    except (TypeError, ValueError):
        return jsonify({"error": "Select an eligible plan for this withdrawal."}), 400
    if not amount.is_finite() or amount <= Decimal("0.00") or not wallet_address:
        return jsonify({"error": "Enter a valid amount and destination wallet address."}), 400

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id FROM users WHERE id = %s;", (user_id,))
            user = cur.fetchone()
            if not user:
                return jsonify({"error": "User account not found."}), 404

            cur.execute("""
                SELECT id, amount, daily_rate, tier_name, lock_days, status, approved_at, unlock_at, created_at
                FROM deposits
                WHERE id = %s AND user_id = %s AND status = 'Approved'
                FOR UPDATE;
            """, (deposit_id, user["id"]))
            deposit = cur.fetchone()
            if not deposit:
                return jsonify({"error": "Approved plan not found."}), 404

            approved_at = deposit.get("approved_at") or deposit.get("created_at")
            if not isinstance(approved_at, datetime):
                return jsonify({"error": "This plan does not have a valid approval timestamp."}), 400
            unlock_at = approved_at + timedelta(days=30)
            if datetime.utcnow() < unlock_at:
                return jsonify({
                    "error": f"Withdrawal is locked until {unlock_at.strftime('%Y-%m-%d %H:%M UTC')}."
                }), 400

            accrued_profit, _ = calculate_accrued_profit(
                [deposit],
                datetime.now(timezone.utc),
            )
            cur.execute("""
                SELECT COALESCE(SUM(amount), 0) AS reserved
                FROM withdrawals
                WHERE deposit_id = %s AND status IN ('Pending', 'Approved');
            """, (deposit_id,))
            reserved = Decimal(str(cur.fetchone()["reserved"] or "0"))
            available_profit = Decimal(str(accrued_profit)) - reserved
            if amount > available_profit:
                return jsonify({
                    "error": "Withdrawal amount exceeds the unlocked, unrequested profit for this plan."
                }), 400

            cur.execute("""
                INSERT INTO withdrawals (user_id, deposit_id, amount, wallet_address)
                VALUES (%s, %s, %s, %s)
                RETURNING id, status;
            """, (user["id"], deposit_id, amount, wallet_address))
            withdrawal = cur.fetchone()

            create_alert(
                cur,
                user["id"],
                "Profit Withdrawal Requested",
                f"Your ${amount} withdrawal request for the {deposit['tier_name']} plan is pending admin approval.",
            )
        conn.commit()
        return jsonify({
            "message": "Withdrawal request submitted for admin approval.",
            "withdrawal": withdrawal,
        }), 201
    finally:
        conn.close()


# Update investor profile details, default payout wallet, or password
@app.route("/api/profile", methods=["POST"])
def api_update_profile():
    data = request.get_json(force=True)
    full_name = (data.get("full_name") or "").strip()
    country = (data.get("country") or "Global").strip()
    phone = (data.get("phone") or "").strip()
    default_wallet = (data.get("default_wallet") or "").strip()
    new_password = data.get("new_password") or ""

    conn = get_db()
    try:
        with conn.cursor() as cur:
            user = get_current_user(cur)
            if not user:
                return jsonify({"error": "Sign in to update your profile."}), 401

            cur.execute("""
                UPDATE users
                SET full_name = %s, country = %s, phone = %s, default_wallet = %s
                WHERE id = %s;
            """, (full_name, country, phone, default_wallet, user["id"]))

            if len(new_password) >= 6:
                cur.execute(
                    "UPDATE users SET password_hash = %s WHERE id = %s;",
                    (generate_password_hash(new_password), user["id"]),
                )

            create_alert(cur, user["id"], "Profile Updated", "Your profile information was saved.")
        conn.commit()
        return jsonify({"message": "Profile updated."})
    finally:
        conn.close()


# ==========================================
# ADMIN API ROUTES (Receipts, Balances, Wallets)
# ==========================================

# Verify admin passcode before opening admin data
@app.route("/api/admin/login", methods=["POST"])
def api_admin_login():
    if not verify_admin(request):
        return jsonify({"error": "Invalid admin passcode."}), 401
    return jsonify({"message": "Admin unlocked."})


# Load current users, pending receipts, wallets, and KPI values for the admin panel.
@app.route("/api/admin/overview", methods=["GET"])
def api_admin_overview():
    if not verify_admin(request):
        return jsonify({"error": "Unauthorized."}), 401

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT id, full_name, email, country, active_tier, daily_rate, lock_days,
                       available_balance, total_invested, accumulated_profit
                FROM users
                ORDER BY id DESC;
            """)
            users = cur.fetchall()

            cur.execute("""
                SELECT d.id, d.user_id, u.full_name, u.email, d.amount, d.tier_name,
                       d.daily_rate, d.lock_days, d.crypto_network, d.crypto_amount,
                       d.crypto_symbol, d.tx_reference, d.receipt_filename, d.receipt_data,
                       d.status, d.unlock_at, d.created_at
                FROM deposits d
                JOIN users u ON u.id = d.user_id
                WHERE d.status = 'Pending'
                ORDER BY d.created_at DESC;
            """)
            deposits = cur.fetchall()

            cur.execute("""
                SELECT w.id, w.user_id, w.deposit_id, u.full_name, u.email,
                       w.amount, w.wallet_address, w.status, w.created_at,
                       d.tier_name
                FROM withdrawals w
                JOIN users u ON u.id = w.user_id
                LEFT JOIN deposits d ON d.id = w.deposit_id
                WHERE w.status = 'Pending'
                ORDER BY w.created_at ASC;
            """)
            withdrawals = cur.fetchall()

            cur.execute("SELECT network_key, wallet_address FROM platform_wallets;")
            wallets = {row["network_key"]: row["wallet_address"] for row in cur.fetchall()}

            cur.execute("""
                SELECT COUNT(*) AS total_investors,
                       COALESCE(SUM(total_invested), 0) AS total_active_capital
                FROM users;
            """)
            totals = cur.fetchone()
            cur.execute("""
                SELECT COUNT(*) AS alerts_sent_today
                FROM notifications
                WHERE created_at::date = CURRENT_DATE;
            """)
            alert_totals = cur.fetchone()

            support_threads = fetch_admin_support_conversations(cur)

            return jsonify({
                "users": users,
                "deposits": deposits,
                "withdrawals": withdrawals,
                "support_threads": support_threads,
                "wallets": wallets,
                "stats": {
                    "total_investors": totals["total_investors"],
                    "pending_deposits": len(deposits),
                    "total_active_capital": totals["total_active_capital"],
                    "alerts_sent_today": alert_totals["alerts_sent_today"],
                },
            })
    finally:
        conn.close()


# Return the latest preview and unread count for every investor support conversation.
@app.route("/api/admin/support/conversations", methods=["GET"])
def api_admin_support_conversations():
    if not verify_admin(request):
        return jsonify({"error": "Unauthorized."}), 401

    conn = get_db()
    try:
        with conn.cursor() as cur:
            conversations = fetch_admin_support_conversations(cur)
        return jsonify({"conversations": conversations})
    finally:
        conn.close()


# Load a full investor conversation, mark incoming messages read, or save an admin reply.
@app.route("/api/admin/support/messages/<int:user_id>", methods=["GET", "POST"])
@app.route("/api/admin/support-chats/<int:user_id>/messages", methods=["GET", "POST"])
def api_admin_support_messages(user_id: int):
    if not verify_admin(request):
        return jsonify({"error": "Unauthorized."}), 401

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id, full_name, email FROM users WHERE id = %s;", (user_id,))
            user = cur.fetchone()
            if not user:
                return jsonify({"error": "Investor account not found."}), 404

            if request.method == "POST":
                data = request.get_json(silent=True)
                message = data.get("message") if isinstance(data, dict) else None
                if not isinstance(message, str) or not message.strip() or len(message.strip()) > 4000:
                    return jsonify({"error": "Enter a message between 1 and 4,000 characters."}), 400
                cur.execute("""
                    INSERT INTO support_messages (user_id, sender_role, message, is_read)
                    VALUES (%s, 'admin', %s, FALSE)
                    RETURNING id, sender_role, message, is_read, created_at;
                """, (user_id, message.strip()))
                saved_message = cur.fetchone()
                create_alert(
                    cur,
                    user_id,
                    "Support replied",
                    "A support agent replied to your live chat.",
                )
                conn.commit()
                saved_message["created_at"] = dashboard_timestamp(saved_message.get("created_at"))
                return jsonify({"message": saved_message}), 201

            cur.execute("""
                UPDATE support_messages
                SET is_read = TRUE
                WHERE user_id = %s AND sender_role = 'investor' AND is_read = FALSE;
            """, (user_id,))
            conn.commit()
            cur.execute("""
                SELECT id, sender_role, message, is_read, created_at
                FROM support_messages
                WHERE user_id = %s
                ORDER BY created_at ASC, id ASC;
            """, (user_id,))
            messages = cur.fetchall()
            for message in messages:
                message["created_at"] = dashboard_timestamp(message.get("created_at"))
            return jsonify({"user": user, "messages": messages})
    finally:
        conn.close()


# Permanently remove an investor; related records use ON DELETE CASCADE foreign keys.
@app.route("/api/admin/users/<int:user_id>", methods=["DELETE"])
def api_delete_user(user_id: int):
    if not verify_admin(request):
        return jsonify({"error": "Unauthorized."}), 401

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM users WHERE id = %s RETURNING id;", (user_id,))
            deleted_user = cur.fetchone()
            if not deleted_user:
                return jsonify({"error": "User not found."}), 404
        conn.commit()
        return jsonify({
            "message": "Investor and related records permanently deleted.",
            "user_id": user_id,
        })
    finally:
        conn.close()


# Approve or reject a user's deposit receipt and set withdrawal unlock timestamp
@app.route("/api/admin/deposits/<int:deposit_id>/review", methods=["POST"])
def api_review_deposit(deposit_id: int):
    if not verify_admin(request):
        return jsonify({"error": "Unauthorized."}), 401

    data = request.get_json(force=True)
    decision = data.get("decision")
    if decision not in ("Approved", "Rejected"):
        return jsonify({"error": "Decision must be Approved or Rejected."}), 400

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM deposits WHERE id = %s;", (deposit_id,))
            dep = cur.fetchone()
            if not dep:
                return jsonify({"error": "Deposit record not found."}), 404

            now = datetime.utcnow()
            # Start the universal 30-day lock at the exact admin approval time.
            lock_days = 30
            unlock_at = now + timedelta(days=lock_days) if decision == "Approved" else None

            cur.execute("""
                UPDATE deposits
                SET status = %s, lock_days = %s, approved_at = %s, unlock_at = %s
                WHERE id = %s;
            """, (decision, lock_days, now if decision == "Approved" else None, unlock_at, deposit_id))

            if decision == "Approved":
                cur.execute("""
                    UPDATE users
                    SET available_balance = available_balance + %s,
                        total_invested = total_invested + %s,
                        active_tier = %s,
                        daily_rate = %s,
                        lock_days = %s
                    WHERE id = %s;
                """, (
                    dep["amount"],
                    dep["amount"],
                    dep["tier_name"],
                    dep["daily_rate"],
                    lock_days,
                    dep["user_id"],
                ))
                create_alert(
                    cur,
                    dep["user_id"],
                    f"Deposit Approved — {dep['tier_name']} Tier",
                    f"${dep['amount']} approved. Withdrawal unlocks after {lock_days} full days.",
                )
            else:
                create_alert(
                    cur,
                    dep["user_id"],
                    "Deposit Receipt Rejected",
                    f"Your ${dep['amount']} deposit receipt was rejected. Please check details or re-upload.",
                )
        conn.commit()
        return jsonify({"message": f"Deposit {decision.lower()}."})
    finally:
        conn.close()


# Approve or reject queued withdrawals without paying out automatically.
@app.route("/api/admin/withdrawals/<int:withdrawal_id>/review", methods=["POST"])
def api_review_withdrawal(withdrawal_id: int):
    if not verify_admin(request):
        return jsonify({"error": "Unauthorized."}), 401

    data = request.get_json(force=True)
    decision = data.get("decision")
    if decision not in ("Approved", "Rejected"):
        return jsonify({"error": "Decision must be Approved or Rejected."}), 400

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT id, user_id, amount, status
                FROM withdrawals
                WHERE id = %s
                FOR UPDATE;
            """, (withdrawal_id,))
            withdrawal = cur.fetchone()
            if not withdrawal:
                return jsonify({"error": "Withdrawal request not found."}), 404
            if withdrawal["status"] != "Pending":
                return jsonify({"error": "This withdrawal request has already been reviewed."}), 409

            cur.execute("""
                UPDATE withdrawals
                SET status = %s, reviewed_at = %s
                WHERE id = %s;
            """, (decision, datetime.utcnow(), withdrawal_id))
            create_alert(
                cur,
                withdrawal["user_id"],
                f"Withdrawal {decision}",
                f"Your ${withdrawal['amount']} withdrawal request was {decision.lower()} by admin.",
            )
        conn.commit()
        return jsonify({"message": f"Withdrawal {decision.lower()}."})
    finally:
        conn.close()


# Edit a user's balance (credit, debit, or set exact value) and send an alert notification
@app.route("/api/admin/users/<int:user_id>/balance", methods=["POST"])
def api_edit_user_balance(user_id: int):
    if not verify_admin(request):
        return jsonify({"error": "Unauthorized."}), 401

    data = request.get_json(force=True)
    field = data.get("field")
    action = data.get("action")
    alert_msg = (data.get("alert_message") or "").strip()

    allowed_fields = {"available_balance", "accumulated_profit", "total_invested"}
    if field not in allowed_fields or action not in {"credit", "debit", "set"}:
        return jsonify({"error": "Invalid balance field or action."}), 400

    try:
        amount = Decimal(str(data.get("amount", "0")))
    except Exception:
        return jsonify({"error": "Invalid amount."}), 400

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT id, full_name, available_balance, accumulated_profit, total_invested FROM users WHERE id = %s;",
                (user_id,),
            )
            user = cur.fetchone()
            if not user:
                return jsonify({"error": "User not found."}), 404

            current_val = Decimal(str(user[field]))
            if action == "credit":
                new_val = current_val + amount
            elif action == "debit":
                new_val = max(Decimal("0.00"), current_val - amount)
            else:
                new_val = amount

            cur.execute(f"UPDATE users SET {field} = %s WHERE id = %s;", (new_val, user_id))
            create_alert(
                cur,
                user_id,
                "Account Balance Updated",
                alert_msg or f"Your {field.replace('_', ' ')} is now ${new_val:.2f}.",
            )
        conn.commit()
        return jsonify({"message": "Balance updated and alert sent.", "new_value": str(new_val)})
    finally:
        conn.close()


# Update platform receiving wallet addresses shown to investors
@app.route("/api/admin/wallets", methods=["POST"])
def api_update_wallets():
    if not verify_admin(request):
        return jsonify({"error": "Unauthorized."}), 401

    data = request.get_json(force=True)
    conn = get_db()
    try:
        with conn.cursor() as cur:
            for key in ("USDT (TRC20)", "Bitcoin (BTC)", "Ethereum (ERC20)"):
                if data.get(key):
                    cur.execute("""
                        INSERT INTO platform_wallets (network_key, wallet_address)
                        VALUES (%s, %s)
                        ON CONFLICT (network_key) DO UPDATE SET wallet_address = EXCLUDED.wallet_address;
                    """, (key, data[key].strip()))
        conn.commit()
        return jsonify({"message": "Platform wallet addresses saved."})
    finally:
        conn.close()


# Initialize database tables and seed default wallets when the app starts
try:
    init_db()
except Exception as exc:
    print(f"Database init warning: {exc}")


# Run Flask development server when executed directly
if __name__ == "__main__":
    app.run(debug=True)