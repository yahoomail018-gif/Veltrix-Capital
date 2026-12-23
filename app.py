import json
import math
import os
import re
import secrets
import smtplib
import threading
import time
import urllib.request
from datetime import datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
from email.message import EmailMessage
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

# Centralize network names, symbols, display precision, and realistic fallback prices (Dec 20, 2026).
CRYPTO_NETWORKS = {
    "USDT (TRC20)": {"symbol": "USDT", "coingecko_id": "tether", "decimals": 2, "fallback_price": 1.00},
    "Bitcoin (BTC)": {"symbol": "BTC", "coingecko_id": "bitcoin", "decimals": 8, "fallback_price": 46742.16},
    "Ethereum (ERC20)": {"symbol": "ETH", "coingecko_id": "ethereum", "decimals": 6, "fallback_price": 1545.23},
}
CRYPTO_RATE_CACHE_SECONDS = 60
crypto_rate_cache = {"expires_at": 0.0, "rates": None}
crypto_rate_cache_lock = threading.Lock()

# Calling code, allowed national digit lengths, and prefix rules for country-to-phone matching.
COUNTRY_PHONE_RULES = {
    "Nigeria": {"dial": "234", "lengths": (10,), "pattern": r"^(70|80|81|90|91)\d{8}$"},
    "United States": {"dial": "1", "lengths": (10,), "pattern": r"^[2-9]\d{9}$"},
    "Canada": {"dial": "1", "lengths": (10,), "pattern": r"^[2-9]\d{9}$"},
    "United Kingdom": {"dial": "44", "lengths": (10,), "pattern": r"^7\d{9}$"},
    "Germany": {"dial": "49", "lengths": (10, 11), "pattern": r"^1[5-7]\d{8,9}$"},
    "Italy": {"dial": "39", "lengths": (9, 10), "pattern": r"^3\d{8,9}$"},
    "France": {"dial": "33", "lengths": (9,), "pattern": r"^[67]\d{8}$"},
    "Philippines": {"dial": "63", "lengths": (10,), "pattern": r"^9\d{9}$"},
    "Poland": {"dial": "48", "lengths": (9,), "pattern": r"^[4-8]\d{8}$"},
    "Ukraine": {"dial": "380", "lengths": (9,), "pattern": r"^\d{9}$"},
}

PENDING_REGISTRATIONS = {}
PENDING_REG_LOCK = threading.Lock()
OTP_TTL_SECONDS = 600
OTP_RESEND_COOLDOWN = 60


def normalize_and_validate_phone(country: str, raw_phone: str):
    """Validate that raw_phone matches the selected country's calling code and format."""
    cleaned = re.sub(r"[^\d+]", "", (raw_phone or "").strip())
    digits = re.sub(r"\D", "", cleaned)

    if not country:
        return None, "Choose a country first."

    if country == "Other":
        if not cleaned.startswith("+") or not (7 <= len(digits) <= 15):
            return None, "For Other countries, enter a valid international number starting with + (7â€“15 digits)."
        return f"+{digits}", None

    rule = COUNTRY_PHONE_RULES.get(country)
    if not rule:
        if not (7 <= len(digits) <= 15):
            return None, "Enter a valid phone number (7â€“15 digits)."
        return f"+{digits}", None

    dial = rule["dial"]
    if cleaned.startswith("+"):
        if not digits.startswith(dial):
            return None, f"Phone number does not match {country} (+{dial})."
        national = digits[len(dial):]
    else:
        if digits.startswith(dial) and len(digits) > max(rule["lengths"]):
            national = digits[len(dial):]
        elif country not in ("United States", "Canada"):
            national = digits.lstrip("0")
        else:
            national = digits

    if len(national) not in rule["lengths"] or not re.match(rule["pattern"], national):
        return None, f"Phone number does not match {country} (+{dial}). Please check the dialing code and digits."

    return f"+{dial}{national}", None


def dispatch_otp(channel: str, destination: str, code: str, purpose: str):
    """Return the code directly for on-page display without external email/SMTP calls."""
    app.logger.info("OTP [%s via %s -> %s]: %s", purpose, channel, destination, code)
    return "demo", code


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

            cur.execute("ALTER TABLE deposits ADD COLUMN IF NOT EXISTS crypto_amount NUMERIC(30, 12);")
            cur.execute("ALTER TABLE deposits ADD COLUMN IF NOT EXISTS crypto_symbol VARCHAR(12);")
            cur.execute("ALTER TABLE deposits ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP;")

            cur.execute("""
                UPDATE deposits
                SET approved_at = created_at
                WHERE status = 'Approved' AND approved_at IS NULL;
            """)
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
            cur.execute("ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS deposit_id INTEGER REFERENCES deposits(id) ON DELETE SET NULL;")
            cur.execute("ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP;")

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

            cur.execute("""
                CREATE TABLE IF NOT EXISTS platform_wallets (
                    network_key VARCHAR(40) PRIMARY KEY,
                    wallet_address TEXT NOT NULL
                );
            """)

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


def create_alert(cur, user_id, title, message):
    cur.execute("""
        INSERT INTO notifications (user_id, title, message)
        VALUES (%s, %s, %s);
    """, (user_id, title, message))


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
    if not isinstance(value, datetime):
        return value
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    else:
        value = value.astimezone(timezone.utc)
    return value.isoformat().replace("+00:00", "Z")


def dashboard_number(value):
    try:
        number = float(value)
    except (TypeError, ValueError, OverflowError):
        return 0.0
    return number if math.isfinite(number) else 0.0


def empty_dashboard_payload():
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


def classify_tier(amount: Decimal):
    if amount >= Decimal("2000.00"):
        return ("VIP", Decimal("0.1000"), 30)
    if amount >= Decimal("500.00"):
        return ("Pro", Decimal("0.0800"), 30)
    return ("Standard", Decimal("0.0625"), 30)


def get_current_user(cur):
    user_id = session.get("user_id")
    if not user_id:
        return None
    cur.execute("SELECT * FROM users WHERE id = %s;", (user_id,))
    return cur.fetchone()


def verify_admin(req):
    expected = os.getenv("ADMIN_PASSCODE", "055012").strip()
    provided = req.headers.get("X-Admin-Passcode") or (req.get_json(silent=True) or {}).get("passcode")
    return isinstance(provided, str) and provided.strip() == expected


def fetch_admin_support_conversations(cur):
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
@app.route("/health", methods=["GET", "HEAD"])
def health():
    return "OK", 200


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
    session.clear()
    return redirect("/login.html")


@app.route("/admin.html")
def admin():
    return render_template("admin.html")


@app.route("/style.css")
def serve_css():
    return app.send_static_file("style.css")


@app.route("/script.js")
def serve_js():
    return app.send_static_file("script.js")


# ==========================================
# AUTHENTICATION & PASSWORD RESET API ROUTES
# ==========================================

@app.route("/api/register/request-otp", methods=["POST"])
def api_register_request_otp():
    data = request.get_json(silent=True) or {}
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    raw_phone = (data.get("phone") or "").strip()
    password = data.get("password") or ""
    country_rule_key = (data.get("country_rule_key") or data.get("country") or "").strip()
    other_country = (data.get("other_country") or "").strip()
    country = other_country if country_rule_key == "Other" else (data.get("country") or country_rule_key).strip()

    if not full_name or not email or not raw_phone or len(password) < 8:
        return jsonify({"error": "Full name, email, phone number, and at least 8-character password are required."}), 400
    if not country or len(country) > 80:
        return jsonify({"error": "Enter a valid country (80 characters or fewer)."}), 400

    normalized_phone, phone_err = normalize_and_validate_phone(country_rule_key or country, raw_phone)
    if phone_err:
        return jsonify({"error": phone_err}), 400

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id FROM users WHERE LOWER(email) = LOWER(%s);", (email,))
            if cur.fetchone():
                return jsonify({"error": "Email is already registered."}), 409

            cur.execute("SELECT id FROM users WHERE phone = %s;", (normalized_phone,))
            if cur.fetchone():
                return jsonify({"error": "Phone number is already registered."}), 409

            pw_hash = generate_password_hash(password)
            cur.execute("""
                INSERT INTO users (full_name, email, phone, password_hash, country)
                VALUES (%s, %s, %s, %s, %s)
                RETURNING id, full_name, email, phone, country;
            """, (full_name, email, normalized_phone, pw_hash, country))
            user = cur.fetchone()
            create_alert(cur, user["id"], "Welcome to Veltrix Capital", "Account created. Minimum deposit is $100.")
        conn.commit()
        session["user_id"] = user["id"]
        return jsonify({
            "message": "Account created.",
            "user": user,
            "redirect": "/dashboard.html",
        }), 201
    finally:
        conn.close()


@app.route("/api/register/verify-otp", methods=["POST"])
def api_register_verify_otp():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    code = (data.get("code") or "").strip()

    if not email or not re.fullmatch(r"\d{6}", code):
        return jsonify({"error": "Enter your email and the 6-digit verification code."}), 400

    with PENDING_REG_LOCK:
        pending = PENDING_REGISTRATIONS.get(email)
        if not pending:
            return jsonify({"error": "No pending registration found. Request a code first."}), 400
        if time.time() > pending["expires_at"]:
            PENDING_REGISTRATIONS.pop(email, None)
            return jsonify({"error": "Verification code expired. Request a new code."}), 400
        if not secrets.compare_digest(pending["code"], code):
            return jsonify({"error": "Invalid verification code."}), 400

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id FROM users WHERE LOWER(email) = LOWER(%s);", (email,))
            if cur.fetchone():
                return jsonify({"error": "Email is already registered."}), 409

            cur.execute("SELECT id FROM users WHERE phone = %s;", (pending["phone"],))
            if cur.fetchone():
                return jsonify({"error": "Phone number is already registered."}), 409

            cur.execute("""
                INSERT INTO users (full_name, email, phone, password_hash, country)
                VALUES (%s, %s, %s, %s, %s)
                RETURNING id, full_name, email, phone, country;
            """, (
                pending["full_name"],
                pending["email"],
                pending["phone"],
                pending["password_hash"],
                pending["country"],
            ))
            user = cur.fetchone()
            create_alert(cur, user["id"], "Welcome to Veltrix Capital", "Account verified and created. Minimum deposit is $100.")
        conn.commit()
        with PENDING_REG_LOCK:
            PENDING_REGISTRATIONS.pop(email, None)
        session["user_id"] = user["id"]
        return jsonify({"message": "Account verified and created.", "user": user, "redirect": "/dashboard.html"}), 201
    finally:
        conn.close()


@app.route("/api/register", methods=["POST"])
def api_register():
    data = request.get_json(force=True)
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    raw_phone = (data.get("phone") or "").strip()
    password = data.get("password") or ""
    raw_country = data.get("country", "Global")
    if not isinstance(raw_country, str):
        return jsonify({"error": "Enter a valid country."}), 400
    country = raw_country.strip()

    if not full_name or not email or not raw_phone or len(password) < 6:
        return jsonify({"error": "Name, email, phone number, and at least 6-character password are required."}), 400
    if not country:
        return jsonify({"error": "Country is required."}), 400
    if len(country) > 80:
        return jsonify({"error": "Country must be 80 characters or fewer."}), 400

    country_rule_key = (data.get("country_rule_key") or country).strip()
    phone, phone_err = normalize_and_validate_phone(country_rule_key, raw_phone)
    if phone_err:
        return jsonify({"error": phone_err}), 400

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id FROM users WHERE email = %s;", (email,))
            if cur.fetchone():
                return jsonify({"error": "Email is already registered."}), 409

            cur.execute("SELECT id FROM users WHERE phone = %s;", (phone,))
            if cur.fetchone():
                return jsonify({"error": "Phone number is already registered."}), 409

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


@app.route("/api/login", methods=["POST"])
def api_login():
    data = request.get_json(force=True)
    identifier = (data.get("identifier") or data.get("email") or "").strip()
    password = data.get("password") or ""

    conn = get_db()
    try:
        with conn.cursor() as cur:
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


@app.route("/api/forgot-password/request", methods=["POST"])
def api_forgot_request():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Choose email or phone and enter your registered contact."}), 400
    raw_method = data.get("method") or data.get("channel")
    method = raw_method.strip().lower() if isinstance(raw_method, str) else ""
    raw_identifier = data.get("identifier") or data.get("email") or data.get("phone") or ""
    identifier = raw_identifier.strip() if isinstance(raw_identifier, str) else ""
    if not method:
        method = "phone" if data.get("phone") else "email"
    if method not in {"email", "phone"} or not identifier:
        return jsonify({"error": "Choose email or phone and enter your registered contact."}), 400

    if method == "phone":
        country = (data.get("country") or "").strip()
        normalized_phone, phone_err = normalize_and_validate_phone(country, identifier)
        if phone_err:
            return jsonify({"error": phone_err}), 400
        identifier = normalized_phone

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

        delivery_status, preview = dispatch_otp(method, identifier, code, "Password Reset")
        if method == "phone":
            payload = {
                "message": f"Reset code generated for {identifier}. Copy it below to reset your password.",
                "channel": "phone",
                "delivery_status": delivery_status,
                "reset_code": code,
                "preview_code": preview or code,
            }
        else:
            payload = {
                "message": f"Reset code generated for {identifier.lower()}. Copy it below to reset your password.",
                "channel": "email",
                "delivery_status": delivery_status,
                "reset_code": code,
                "preview_code": preview or code,
            }
        return jsonify(payload)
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
