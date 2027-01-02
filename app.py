import base64
import hashlib
import hmac
import json
import math
import os
import re
import secrets
import smtplib
import threading
import time
import urllib.parse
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
CRYPTO_RATE_CACHE_SECONDS = 300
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
    """Deliver one-time codes only through a configured, verified contact channel."""
    smtp_host = os.getenv("SMTP_HOST")
    smtp_enabled = (os.getenv("ENABLE_SMTP_RESET") or "").strip().lower() == "true"
    if channel == "email":
        if not smtp_enabled or not smtp_host:
            return "unavailable", None
        try:
            msg = EmailMessage()
            msg["Subject"] = f"Veltrix Capital {purpose} Code"
            msg["From"] = os.getenv("SMTP_FROM", "no-reply@veltrixcapital.com")
            msg["To"] = destination
            msg.set_content(f"Your Veltrix Capital verification code is {code}. It expires in 10 minutes.")
            with smtplib.SMTP(smtp_host, int(os.getenv("SMTP_PORT", "587")), timeout=10) as server:
                server.starttls()
                if os.getenv("SMTP_USER"):
                    server.login(os.getenv("SMTP_USER"), os.getenv("SMTP_PASS", ""))
                server.send_message(msg)
            return "sent", None
        except Exception:
            app.logger.exception("SMTP password-reset delivery failed.")
            return "failed", None

    if channel == "phone":
        account_sid = os.getenv("TWILIO_ACCOUNT_SID")
        auth_token = os.getenv("TWILIO_AUTH_TOKEN")
        from_number = os.getenv("TWILIO_FROM_NUMBER")
        if account_sid and auth_token and from_number:
            credentials = base64.b64encode(f"{account_sid}:{auth_token}".encode()).decode()
            payload = urllib.parse.urlencode({
                "To": destination,
                "From": from_number,
                "Body": f"Your Veltrix Capital {purpose.lower()} code is {code}. It expires in 10 minutes.",
            }).encode()
            sms_request = urllib.request.Request(
                f"https://api.twilio.com/2010-04-01/Accounts/{account_sid}/Messages.json",
                data=payload,
                headers={
                    "Authorization": f"Basic {credentials}",
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                method="POST",
            )
            try:
                with urllib.request.urlopen(sms_request, timeout=10) as response:
                    if not 200 <= response.status < 300:
                        raise RuntimeError("SMS provider rejected the verification message.")
                return "sent", None
            except Exception:
                app.logger.exception("SMS password-reset delivery failed.")
                return "failed", None

    return "unavailable", None


def hash_reset_code(code: str) -> str:
    secret = os.getenv("RESET_CODE_PEPPER") or app.secret_key
    secret_bytes = secret if isinstance(secret, bytes) else str(secret).encode()
    if not secret_bytes or secret_bytes == b"veltrix-secret-key-change-me":
        raise RuntimeError("Configure RESET_CODE_PEPPER or a non-default SECRET_KEY before issuing reset codes.")
    return hmac.new(secret_bytes, code.encode(), hashlib.sha256).hexdigest()


def allow_local_reset_code_preview() -> bool:
    if (os.getenv("DEV_SHOW_RESET_OTP", "true") or "").strip().lower() != "true":
        return False

    deployment_markers = (
        "RENDER",
        "RENDER_SERVICE_ID",
        "DYNO",
        "RAILWAY_ENVIRONMENT",
        "VERCEL",
        "K_SERVICE",
        "AWS_LAMBDA_FUNCTION_NAME",
    )
    if any(os.getenv(marker) for marker in deployment_markers):
        return False
    environment_names = ("FLASK_ENV", "ENVIRONMENT")
    if any((os.getenv(name) or "").strip().lower() in {"prod", "production"} for name in environment_names):
        return False

    remote_addr = request.remote_addr
    host = urllib.parse.urlsplit(f"//{request.host}").hostname
    return remote_addr in {"127.0.0.1", "::1"} and host in {"127.0.0.1", "localhost", "::1"}


def ensure_password_reset_schema(cur):
    def load_columns():
        cur.execute("""
            SELECT column_name, character_maximum_length
            FROM information_schema.columns
            WHERE table_schema = current_schema() AND table_name = 'users';
        """)
        return {row["column_name"]: row for row in cur.fetchall()}

    columns = load_columns()
    required_contact_columns = {"id", "email", "phone"}
    missing_contact_columns = required_contact_columns - columns.keys()
    if missing_contact_columns:
        raise RuntimeError(
            "Password-reset schema is missing required users columns: "
            + ", ".join(sorted(missing_contact_columns))
        )

    reset_column_definitions = {
        "reset_code": "VARCHAR(255)",
        "reset_expiry": "TIMESTAMP",
        "reset_attempts": "INTEGER NOT NULL DEFAULT 0",
    }
    for column, definition in reset_column_definitions.items():
        if column not in columns:
            cur.execute(f"ALTER TABLE users ADD COLUMN {column} {definition};")

    if "reset_code" not in columns or "reset_expiry" not in columns or "reset_attempts" not in columns:
        columns = load_columns()
    if set(reset_column_definitions) - columns.keys():
        raise RuntimeError("Unable to initialize password-reset columns on users.")

    code_column_length = columns["reset_code"].get("character_maximum_length")
    if code_column_length is not None and code_column_length < 64:
        cur.execute("ALTER TABLE users ALTER COLUMN reset_code TYPE VARCHAR(255);")
        cur.execute("""
            UPDATE users
            SET reset_code = NULL, reset_expiry = NULL, reset_attempts = 0
            WHERE reset_code IS NOT NULL AND reset_code !~ '^[a-f0-9]{64}$';
        """)


def get_crypto_rates():
    """Return cached USD crypto rates, falling back safely if the public API is unavailable."""
    now = time.monotonic()
    fallback_rates = {
        network: details["fallback_price"]
        for network, details in CRYPTO_NETWORKS.items()
    }
    fallback_rates["USDT (TRC20)"] = 1.0
    with crypto_rate_cache_lock:
        if now < crypto_rate_cache["expires_at"]:
            cached_rates = crypto_rate_cache["rates"]
            return dict(cached_rates) if cached_rates is not None else dict(fallback_rates)

        errors = []
        try:
            api_request = urllib.request.Request(
                "https://api.coingecko.com/api/v3/simple/price"
                "?ids=tether,bitcoin,ethereum&vs_currencies=usd",
                headers={"User-Agent": "VeltrixCapital/1.0"},
            )
            with urllib.request.urlopen(api_request, timeout=3) as response:
                payload = json.loads(response.read().decode("utf-8"))

            rates = {"USDT (TRC20)": 1.0}
            for network in ("Bitcoin (BTC)", "Ethereum (ERC20)"):
                details = CRYPTO_NETWORKS[network]
                price = float(payload[details["coingecko_id"]]["usd"])
                if not math.isfinite(price) or price <= 0:
                    raise ValueError(f"Invalid USD price returned for {details['symbol']}.")
                rates[network] = price
        except Exception as error:
            errors.append(f"CoinGecko: {error}")
        else:
            crypto_rate_cache["rates"] = rates
            crypto_rate_cache["expires_at"] = time.monotonic() + CRYPTO_RATE_CACHE_SECONDS
            return dict(rates)

        try:
            api_request = urllib.request.Request(
                "https://api.binance.com/api/v3/ticker/price"
                '?symbols=%5B%22BTCUSDT%22%2C%22ETHUSDT%22%5D',
                headers={"User-Agent": "VeltrixCapital/1.0"},
            )
            with urllib.request.urlopen(api_request, timeout=3) as response:
                payload = json.loads(response.read().decode("utf-8"))

            prices = {
                item["symbol"]: float(item["price"])
                for item in payload
            }
            rates = {"USDT (TRC20)": 1.0}
            for symbol, network in (
                ("BTCUSDT", "Bitcoin (BTC)"),
                ("ETHUSDT", "Ethereum (ERC20)"),
            ):
                price = prices[symbol]
                if not math.isfinite(price) or price <= 0:
                    raise ValueError(f"Invalid USD price returned for {symbol}.")
                rates[network] = price
        except Exception as error:
            errors.append(f"Binance: {error}")
            app.logger.warning(
                "Unable to fetch live crypto rates from primary or secondary providers; "
                "serving last successful rates or configured fallback: %s",
                "; ".join(errors),
            )
            crypto_rate_cache["expires_at"] = time.monotonic() + CRYPTO_RATE_CACHE_SECONDS
            cached_rates = crypto_rate_cache["rates"]
            return dict(cached_rates) if cached_rates is not None else dict(fallback_rates)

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
                    preferred_plan VARCHAR(20) NOT NULL DEFAULT 'Standard',
                    registration_bonus NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
                    bonus_balance NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
                    bonus_unlocked BOOLEAN NOT NULL DEFAULT FALSE,
                    referral_code VARCHAR(24),
                    referred_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
                    referral_bonus_paid BOOLEAN NOT NULL DEFAULT TRUE,
                    withdrawal_password_hash TEXT,
                    withdrawal_password_updated_at TIMESTAMP,
                    reset_code VARCHAR(255),
                    reset_expiry TIMESTAMP,
                    reset_attempts INTEGER NOT NULL DEFAULT 0,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                );
            """)
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_plan VARCHAR(20) NOT NULL DEFAULT 'Standard';")
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS registration_bonus NUMERIC(12, 2) NOT NULL DEFAULT 0.00;")
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS bonus_balance NUMERIC(12, 2) NOT NULL DEFAULT 0.00;")
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS bonus_unlocked BOOLEAN NOT NULL DEFAULT FALSE;")
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code VARCHAR(24);")
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL;")
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_bonus_paid BOOLEAN NOT NULL DEFAULT TRUE;")
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS withdrawal_password_hash TEXT;")
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS withdrawal_password_updated_at TIMESTAMP;")
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_code VARCHAR(255);")
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_expiry TIMESTAMP;")
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_attempts INTEGER NOT NULL DEFAULT 0;")
            cur.execute("ALTER TABLE users ALTER COLUMN reset_code TYPE VARCHAR(255);")
            cur.execute("""
                UPDATE users
                SET reset_code = NULL, reset_expiry = NULL
                WHERE reset_code IS NOT NULL AND reset_code !~ '^[a-f0-9]{64}$';
            """)
            cur.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_referral_code ON users (referral_code) WHERE referral_code IS NOT NULL;")
            cur.execute("SELECT id FROM users WHERE referral_code IS NULL;")
            for existing_user in cur.fetchall():
                cur.execute(
                    "UPDATE users SET referral_code = %s WHERE id = %s;",
                    (generate_referral_code(cur), existing_user["id"]),
                )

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
            cur.execute("ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS bonus_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00;")
            cur.execute("ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS profit_amount NUMERIC(12, 2);")
            cur.execute("ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS source_type VARCHAR(20) NOT NULL DEFAULT 'plan';")
            cur.execute("ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS referral_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL;")
            cur.execute("UPDATE withdrawals SET profit_amount = amount WHERE profit_amount IS NULL;")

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
                CREATE TABLE IF NOT EXISTS admin_activity (
                    id SERIAL PRIMARY KEY,
                    event_type VARCHAR(40) NOT NULL,
                    message TEXT NOT NULL,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                );
            """)
            cur.execute("""
                CREATE INDEX IF NOT EXISTS idx_admin_activity_created
                ON admin_activity (created_at DESC, id DESC);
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


def record_admin_activity(cur, event_type, message):
    cur.execute("""
        INSERT INTO admin_activity (event_type, message)
        VALUES (%s, %s);
    """, (event_type, message))


def generate_referral_code(cur):
    while True:
        code = secrets.token_urlsafe(8).replace("-", "").replace("_", "").upper()
        cur.execute("SELECT 1 FROM users WHERE referral_code = %s;", (code,))
        if not cur.fetchone():
            return code


def resolve_referrer_id(cur, referral_code):
    if not referral_code:
        return None
    if not isinstance(referral_code, str):
        raise ValueError("Enter a valid referral code.")
    code = referral_code.strip().upper()
    if not re.fullmatch(r"[A-Z0-9]{6,24}", code):
        raise ValueError("Enter a valid referral code.")
    cur.execute("SELECT id FROM users WHERE referral_code = %s;", (code,))
    referrer = cur.fetchone()
    if not referrer:
        raise ValueError("Referral code was not found.")
    return referrer["id"]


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
        "withdrawable_sources": [],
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
    if amount >= Decimal("10000.00"):
        return ("VIP", Decimal("0.1000"), 30)
    if amount >= Decimal("2000.00"):
        return ("Pro", Decimal("0.0800"), 30)
    return ("Standard", Decimal("0.0625"), 30)


def registration_bonus_for_plan(plan):
    return Decimal("5.00")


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
@app.route("/register")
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
    if not session.get("user_id"):
        return redirect("/login.html")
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

@app.route("/api/register", methods=["POST"])
def api_register():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Enter valid registration details."}), 400
    full_name = data.get("full_name")
    email = data.get("email")
    raw_phone = data.get("phone")
    password = data.get("password")
    withdrawal_password = data.get("withdrawal_password")
    full_name = full_name.strip() if isinstance(full_name, str) else ""
    email = email.strip().lower() if isinstance(email, str) else ""
    raw_phone = raw_phone.strip() if isinstance(raw_phone, str) else ""
    password = password if isinstance(password, str) else ""
    withdrawal_password = withdrawal_password if isinstance(withdrawal_password, str) else ""
    raw_country = data.get("country", "Global")
    if not isinstance(raw_country, str):
        return jsonify({"error": "Enter a valid country."}), 400
    country = raw_country.strip()
    preferred_plan = data.get("preferred_plan", "Standard")
    referral_code = data.get("referral_code", "")

    if not full_name or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email) or not raw_phone or len(password) < 6:
        return jsonify({"error": "Name, valid email, phone number, and at least 6-character password are required."}), 400
    if len(withdrawal_password) != 4:
        return jsonify({"error": "Withdrawal password must be exactly 4 characters/digits."}), 400
    if not isinstance(preferred_plan, str) or preferred_plan not in {"Standard", "Pro", "VIP"}:
        return jsonify({"error": "Choose a valid investment plan."}), 400
    if data.get("age_verified") is not True:
        return jsonify({"error": "Confirm that you are 18 or older to register."}), 400
    if not country:
        return jsonify({"error": "Country is required."}), 400
    if len(country) > 80:
        return jsonify({"error": "Country must be 80 characters or fewer."}), 400

    raw_rule_key = data.get("country_rule_key") or country
    if not isinstance(raw_rule_key, str):
        return jsonify({"error": "Enter a valid country."}), 400
    country_rule_key = raw_rule_key.strip()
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

            try:
                referrer_id = resolve_referrer_id(cur, referral_code)
            except ValueError as error:
                return jsonify({"error": str(error)}), 400
            pw_hash = generate_password_hash(password)
            withdrawal_pw_hash = generate_password_hash(withdrawal_password)
            referral_code_for_user = generate_referral_code(cur)
            signup_bonus = registration_bonus_for_plan(preferred_plan)
            cur.execute("""
                INSERT INTO users (
                    full_name, email, phone, password_hash, country, preferred_plan,
                    registration_bonus, bonus_balance, referral_code, referred_by_user_id,
                    referral_bonus_paid, withdrawal_password_hash, withdrawal_password_updated_at
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, CURRENT_TIMESTAMP)
                RETURNING id, full_name, email, phone, country, preferred_plan,
                          registration_bonus, bonus_balance, bonus_unlocked, referral_code;
            """, (
                full_name, email, phone, pw_hash, country, preferred_plan,
                Decimal("0.00"), signup_bonus, referral_code_for_user, referrer_id, True,
                withdrawal_pw_hash,
            ))
            user = cur.fetchone()
            create_alert(cur, user["id"], "Welcome to Veltrix Capital", "Account created. Minimum deposit is $100.")
            if referrer_id is not None:
                referral_reward = Decimal("3.00")
                cur.execute("""
                    UPDATE users
                    SET bonus_balance = bonus_balance + %s
                    WHERE id = %s;
                """, (referral_reward, referrer_id))
                create_alert(
                    cur,
                    referrer_id,
                    "Referral Registration Bonus",
                    f"A new investor registered with your referral code. You earned a ${referral_reward:.2f} bonus.",
                )
            record_admin_activity(cur, "registration", f"New investor registration: {user['full_name']} ({user['email']}).")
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
        raw_country = data.get("country")
        country = raw_country.strip() if isinstance(raw_country, str) else ""
        normalized_phone, phone_err = normalize_and_validate_phone(country, identifier)
        if phone_err:
            return jsonify({"error": phone_err}), 400
        identifier = normalized_phone
    elif not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", identifier):
        return jsonify({"error": "Enter a valid email address."}), 400

    try:
        code = f"{secrets.randbelow(1_000_000):06d}"
        code_hash = hash_reset_code(code)
        expiry = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(minutes=10)
        conn = get_db()
    except Exception:
        app.logger.exception("Unable to prepare a password reset request.")
        return jsonify({"error": "Password reset is temporarily unavailable. Please try again."}), 503
    try:
        with conn.cursor() as cur:
            ensure_password_reset_schema(cur)
            if method == "email":
                cur.execute("SELECT id FROM users WHERE LOWER(email) = LOWER(%s);", (identifier.lower(),))
            else:
                cur.execute("SELECT id FROM users WHERE phone = %s;", (identifier,))
            user = cur.fetchone()
            if not user:
                return jsonify({
                    "message": "If an account matches, a reset code will be sent to that contact."
                })

            cur.execute("""
                UPDATE users
                SET reset_code = %s, reset_expiry = %s, reset_attempts = 0
                WHERE id = %s;
            """, (code_hash, expiry, user["id"]))
        conn.commit()

        try:
            delivery_status, _ = dispatch_otp(method, identifier, code, "Password Reset")
        except Exception:
            app.logger.exception("Password-reset delivery unexpectedly failed.")
            delivery_status = "failed"
        if delivery_status != "sent":
            return jsonify({
            "message": "reset code generated. It expires in 10 minutes.",
            "delivery_status": "local-preview",
            "reset_code": code,
        })
            try:
                with conn.cursor() as cur:
                    cur.execute(
                        "UPDATE users SET reset_code = NULL, reset_expiry = NULL, reset_attempts = 0 WHERE id = %s;",
                        (user["id"],),
                    )
                conn.commit()
            except Exception:
                app.logger.exception("Unable to clear an undelivered password-reset code.")
                return jsonify({
                    "error": "Password reset is temporarily unavailable. Please try again."
                }), 503
            return jsonify({
                "error": f"Unable to deliver the reset code by {method}. Please try again later."
            }), 503
        return jsonify({
            "message": "If an account matches, a reset code will be sent to that contact.",
            "delivery_status": "sent",
        })
    except Exception:
        app.logger.exception("Password reset request failed.")
        return jsonify({"error": "Password reset is temporarily unavailable. Please try again."}), 503
    finally:
        try:
            conn.close()
        except Exception:
            app.logger.exception("Unable to close password-reset database connection.")


@app.route("/api/forgot-password/reset", methods=["POST"])
def api_forgot_reset():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Enter your registered contact, reset code, and new password."}), 400
    raw_method = data.get("method") or data.get("channel")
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
    if not isinstance(new_password, str) or len(new_password) < 8:
        return jsonify({"error": "New password must be at least 8 characters."}), 400
    try:
        expected_code_hash = hash_reset_code(code)
    except RuntimeError:
        app.logger.exception("Password-reset code hashing is not configured.")
        return jsonify({"error": "Password reset is temporarily unavailable. Please try again."}), 503

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cur:
            ensure_password_reset_schema(cur)
            if method == "email":
                cur.execute(
                    "SELECT id, reset_code, reset_expiry, reset_attempts FROM users WHERE LOWER(email) = LOWER(%s) FOR UPDATE;",
                    (identifier.lower(),),
                )
            else:
                cur.execute(
                    "SELECT id, reset_code, reset_expiry, reset_attempts FROM users WHERE phone = %s FOR UPDATE;",
                    (identifier,),
                )
            user = cur.fetchone()
            if not user or not user["reset_code"]:
                return jsonify({"error": "Invalid reset code."}), 400
            now_utc = datetime.now(timezone.utc).replace(tzinfo=None)
            if not user["reset_expiry"] or now_utc >= user["reset_expiry"]:
                cur.execute(
                    "UPDATE users SET reset_code = NULL, reset_expiry = NULL, reset_attempts = 0 WHERE id = %s;",
                    (user["id"],),
                )
                conn.commit()
                return jsonify({"error": "Reset code has expired."}), 400
            attempts_used = user.get("reset_attempts") or 0
            if attempts_used >= 5:
                return jsonify({"error": "Too many invalid attempts. Request a new reset code."}), 429
            if not secrets.compare_digest(user["reset_code"], expected_code_hash):
                attempts = attempts_used + 1
                if attempts >= 5:
                    cur.execute(
                        "UPDATE users SET reset_code = NULL, reset_expiry = NULL, reset_attempts = 0 WHERE id = %s;",
                        (user["id"],),
                    )
                else:
                    cur.execute(
                        "UPDATE users SET reset_attempts = %s WHERE id = %s;",
                        (attempts, user["id"]),
                    )
                conn.commit()
                return jsonify({"error": "Invalid reset code."}), 400

            cur.execute("""
                UPDATE users
                SET password_hash = %s, reset_code = NULL, reset_expiry = NULL, reset_attempts = 0
                WHERE id = %s;
            """, (generate_password_hash(new_password), user["id"]))
            create_alert(cur, user["id"], "Password Changed", "Your account password was updated.")
        conn.commit()
        return jsonify({"message": "Password updated successfully."})
    except Exception:
        app.logger.exception("Password reset verification failed.")
        return jsonify({"error": "Password reset is temporarily unavailable. Please try again."}), 503
    finally:
        if conn is not None:
            try:
                conn.close()
            except Exception:
                app.logger.exception("Unable to close password-reset verification connection.")


# ==========================================
# INVESTOR DASHBOARD, DEPOSITS & WITHDRAWALS
# ==========================================

@app.route("/api/crypto-rates", methods=["GET"])
def api_crypto_rates():
    return jsonify({"rates": get_crypto_rates()})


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

            now_utc = datetime.now(timezone.utc)
            live_accrued_profit, approval_times = calculate_accrued_profit(deposits, now_utc)
            for deposit in deposits:
                unlock_at = deposit.get("unlock_at")
                if isinstance(unlock_at, datetime) and unlock_at.tzinfo is None:
                    unlock_at = unlock_at.replace(tzinfo=timezone.utc)
                deposit["_withdrawal_unlocked"] = (
                    deposit.get("status") == "Approved"
                    and isinstance(unlock_at, datetime)
                    and unlock_at <= now_utc
                )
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
                SELECT id, deposit_id, amount, wallet_address, status, bonus_amount, profit_amount,
                       source_type, referral_user_id, created_at
                FROM withdrawals
                WHERE user_id = %s
                ORDER BY created_at DESC;
            """, (user["id"],))
            withdrawals = cur.fetchall()
            for withdrawal in withdrawals:
                withdrawal["amount"] = dashboard_number(withdrawal.get("amount"))
                withdrawal["bonus_amount"] = dashboard_number(withdrawal.get("bonus_amount"))
                withdrawal["profit_amount"] = dashboard_number(withdrawal.get("profit_amount"))
                withdrawal["created_at"] = dashboard_timestamp(withdrawal.get("created_at"))

            cur.execute("""
                SELECT referred.id
                FROM users AS referred
                WHERE referred.referred_by_user_id = %s
                  AND EXISTS (
                      SELECT 1 FROM deposits
                      WHERE deposits.user_id = referred.id AND deposits.status = 'Approved'
                  )
                ORDER BY referred.id;
            """, (user["id"],))
            approved_referrals = [row["id"] for row in cur.fetchall()]
            active_bonus_claims = {
                (row["source_type"], row["referral_user_id"])
                for row in withdrawals
                if row["status"] in ("Pending", "Approved")
                and row["source_type"] in ("welcome_bonus", "referral_bonus")
            }
            pending_bonus_amount = sum(
                (Decimal(str(row.get("bonus_amount") or "0")) for row in withdrawals
                 if row["status"] == "Pending"),
                Decimal("0.00"),
            )
            available_bonus = max(
                Decimal("0.00"),
                Decimal(str(user.get("bonus_balance") or "0")) - pending_bonus_amount,
            )
            withdrawable_sources = []

            for deposit in deposits:
                withdrawal_unlocked = deposit.pop("_withdrawal_unlocked", False)
                if not withdrawal_unlocked:
                    continue
                cur.execute("""
                    SELECT COALESCE(SUM(COALESCE(profit_amount, amount)), 0) AS reserved
                    FROM withdrawals
                    WHERE deposit_id = %s AND status IN ('Pending', 'Approved');
                """, (deposit["id"],))
                reserved = Decimal(str(cur.fetchone()["reserved"] or "0"))
                available_profit = max(
                    Decimal("0.00"),
                    Decimal(str(deposit.get("accrued_profit") or "0")) - reserved,
                )
                if available_profit >= Decimal("0.01"):
                    withdrawable_sources.append({
                        "source_type": "plan",
                        "deposit_id": deposit["id"],
                        "tier_name": deposit["tier_name"],
                        "amount": dashboard_number(available_profit),
                    })

            has_approved_deposit = any(deposit.get("status") == "Approved" for deposit in deposits)
            if (
                has_approved_deposit
                and user.get("bonus_unlocked")
                and ("welcome_bonus", None) not in active_bonus_claims
                and available_bonus >= Decimal("5.00")
            ):
                withdrawable_sources.append({
                    "source_type": "welcome_bonus",
                    "amount": 5.0,
                })
                available_bonus -= Decimal("5.00")
            for referral_user_id in approved_referrals:
                if (
                    ("referral_bonus", referral_user_id) not in active_bonus_claims
                    and available_bonus >= Decimal("3.00")
                ):
                    withdrawable_sources.append({
                        "source_type": "referral_bonus",
                        "referral_user_id": referral_user_id,
                        "amount": 3.0,
                    })

            user.pop("password_hash", None)
            for private_field in (
                "reset_code",
                "reset_expiry",
                "referred_by_user_id",
                "referral_bonus_paid",
                "withdrawal_password_hash",
            ):
                user.pop(private_field, None)
            balance_fields = ("available_balance", "total_invested", "accumulated_profit")
            for field in balance_fields:
                user[field] = dashboard_number(user.get(field))
            user["daily_rate"] = dashboard_number(user.get("daily_rate"))
            user["lock_days"] = int(dashboard_number(user.get("lock_days")))
            user["registration_bonus"] = dashboard_number(user.get("registration_bonus"))
            user["bonus_balance"] = dashboard_number(user.get("bonus_balance"))
            user["created_at"] = dashboard_timestamp(user.get("created_at"))
            user["withdrawal_password_updated_at"] = dashboard_timestamp(
                user.get("withdrawal_password_updated_at")
            )
            payload["user"] = user
            payload["balances"] = {
                field: user[field]
                for field in balance_fields
            }
            payload["deposits"] = deposits
            payload["withdrawals"] = withdrawals
            payload["withdrawable_sources"] = withdrawable_sources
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
        app.logger.exception("Unable to load dashboard data.")
        payload = empty_dashboard_payload()
        payload["error"] = "Dashboard data is temporarily unavailable."
        return jsonify(payload), 503
    finally:
        if conn is not None:
            try:
                conn.close()
            except Exception:
                app.logger.exception("Unable to close database connection.")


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
                record_admin_activity(cur, "support", f"New support message from investor #{user_id}.")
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


@app.route("/api/deposits", methods=["POST"])
def api_create_deposit():
    data = request.get_json(force=True)
    try:
        amount = Decimal(str(data.get("amount", "0")))
    except Exception:
        return jsonify({"error": "Invalid deposit amount."}), 400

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
            record_admin_activity(cur, "deposit", f"Deposit submitted by {user['full_name']}: ${amount} ({tier_name}).")
            record_admin_activity(cur, "receipt", f"Transaction receipt uploaded by {user['full_name']} for deposit #{dep['id']}.")
        conn.commit()
        return jsonify({"message": "Deposit and receipt submitted.", "deposit": dep}), 201
    finally:
        conn.close()


@app.route("/api/withdrawals", methods=["POST"])
def api_withdraw():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "Sign in to request a withdrawal."}), 401

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Enter valid withdrawal details."}), 400
    withdrawal_password = data.get("withdrawal_password")
    if not isinstance(withdrawal_password, str) or len(withdrawal_password) != 4:
        return jsonify({"error": "Withdrawal password must be exactly 4 characters/digits."}), 400

    try:
        raw_amount = Decimal(str(data.get("amount", "0")))
        amount = raw_amount.quantize(
            Decimal("0.01"),
            rounding=ROUND_HALF_UP,
        )
    except Exception:
        return jsonify({"error": "Invalid withdrawal amount."}), 400

    wallet_address = (data.get("wallet_address") or "").strip()
    source_type = data.get("source_type", "plan")
    if source_type not in ("plan", "welcome_bonus", "referral_bonus"):
        return jsonify({"error": "Select a valid withdrawal source."}), 400
    deposit_id = None
    referral_user_id = None
    if source_type == "plan":
        try:
            deposit_id = int(data.get("deposit_id"))
        except (TypeError, ValueError):
            return jsonify({"error": "Select an eligible plan for this withdrawal."}), 400
    elif source_type == "referral_bonus":
        try:
            referral_user_id = int(data.get("referral_user_id"))
        except (TypeError, ValueError):
            return jsonify({"error": "Select an eligible referral bonus."}), 400
    if (
        not amount.is_finite()
        or raw_amount != amount
        or amount <= Decimal("0.00")
        or not wallet_address
    ):
        return jsonify({"error": "Enter a valid amount and destination wallet address."}), 400

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT id, withdrawal_password_hash, bonus_balance, bonus_unlocked
                FROM users
                WHERE id = %s
                FOR UPDATE;
            """, (user_id,))
            user = cur.fetchone()
            if not user:
                return jsonify({"error": "User account not found."}), 404
            if not user.get("withdrawal_password_hash"):
                return jsonify({
                    "error": "Set a withdrawal password in Security settings before requesting a withdrawal."
                }), 400
            if not check_password_hash(user["withdrawal_password_hash"], withdrawal_password):
                return jsonify({"error": "Your withdrawal password is incorrect."}), 403

            bonus_amount = Decimal("0.00")
            profit_amount = Decimal("0.00")
            deposit = None
            if source_type == "plan":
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
                    SELECT COALESCE(SUM(COALESCE(profit_amount, amount)), 0) AS reserved
                    FROM withdrawals
                    WHERE deposit_id = %s AND status IN ('Pending', 'Approved');
                """, (deposit_id,))
                reserved = Decimal(str(cur.fetchone()["reserved"] or "0"))
                available_profit = max(Decimal("0.00"), Decimal(str(accrued_profit)) - reserved)
                if amount > available_profit:
                    return jsonify({
                        "error": "Withdrawal amount exceeds the unlocked profit for this plan."
                    }), 400
                profit_amount = amount
            else:
                bonus_amount = Decimal("5.00") if source_type == "welcome_bonus" else Decimal("3.00")
                if amount != bonus_amount:
                    return jsonify({
                        "error": f"The selected bonus must be withdrawn as exactly ${bonus_amount:.2f}."
                    }), 400

                cur.execute("""
                    SELECT COALESCE(SUM(bonus_amount), 0) AS reserved
                    FROM withdrawals
                    WHERE user_id = %s AND status = 'Pending';
                """, (user["id"],))
                reserved_bonus = Decimal(str(cur.fetchone()["reserved"] or "0"))
                if Decimal(str(user["bonus_balance"] or "0")) - reserved_bonus < bonus_amount:
                    return jsonify({"error": "The selected bonus balance is no longer available."}), 400

                if source_type == "welcome_bonus":
                    cur.execute("""
                        SELECT 1
                        FROM deposits
                        WHERE user_id = %s AND status = 'Approved'
                        LIMIT 1;
                    """, (user["id"],))
                    if not user["bonus_unlocked"] or not cur.fetchone():
                        return jsonify({"error": "The welcome bonus unlocks after your first approved deposit."}), 400
                    cur.execute("""
                        SELECT 1 FROM withdrawals
                        WHERE user_id = %s AND source_type = 'welcome_bonus'
                          AND status IN ('Pending', 'Approved')
                        LIMIT 1;
                    """, (user["id"],))
                else:
                    cur.execute("""
                        SELECT 1
                        FROM users AS referred
                        WHERE referred.id = %s
                          AND referred.referred_by_user_id = %s
                          AND EXISTS (
                              SELECT 1 FROM deposits
                              WHERE deposits.user_id = referred.id AND deposits.status = 'Approved'
                          )
                        FOR UPDATE;
                    """, (referral_user_id, user["id"]))
                    if not cur.fetchone():
                        return jsonify({"error": "The referral bonus unlocks after the referred user's first approved deposit."}), 400
                    cur.execute("""
                        SELECT 1 FROM withdrawals
                        WHERE user_id = %s AND source_type = 'referral_bonus'
                          AND referral_user_id = %s AND status IN ('Pending', 'Approved')
                        LIMIT 1;
                    """, (user["id"], referral_user_id))
                if cur.fetchone():
                    return jsonify({"error": "This bonus has already been requested or paid."}), 409

            cur.execute("""
                INSERT INTO withdrawals (
                    user_id, deposit_id, amount, wallet_address, bonus_amount, profit_amount,
                    source_type, referral_user_id
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id, status;
            """, (
                user["id"], deposit_id, amount, wallet_address, bonus_amount, profit_amount,
                source_type, referral_user_id,
            ))
            withdrawal = cur.fetchone()

            source_label = (
                f"the {deposit['tier_name']} plan"
                if source_type == "plan"
                else "the welcome bonus"
                if source_type == "welcome_bonus"
                else "a referral bonus"
            )
            create_alert(
                cur,
                user["id"],
                "Withdrawal Requested",
                f"Your ${amount} withdrawal request for {source_label} is pending admin approval.",
            )
            record_admin_activity(cur, "withdrawal", f"Withdrawal requested by investor #{user['id']}: ${amount}.")
        conn.commit()
        return jsonify({
            "message": "Withdrawal request submitted for admin approval.",
            "withdrawal": withdrawal,
        }), 201
    finally:
        conn.close()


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


@app.route("/api/withdrawal-password", methods=["POST"])
def api_update_withdrawal_password():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "Sign in to update your withdrawal password."}), 401

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Enter valid password details."}), 400

    current_account_password = data.get("current_account_password")
    current_withdrawal_password = data.get("current_withdrawal_password")
    new_password = data.get("new_password")
    confirm_password = data.get("confirm_password")
    password_fields = (
        current_account_password,
        current_withdrawal_password,
        new_password,
        confirm_password,
    )
    if any(value is not None and not isinstance(value, str) for value in password_fields):
        return jsonify({"error": "Password fields must contain text."}), 400
    current_account_password = current_account_password or ""
    current_withdrawal_password = current_withdrawal_password or ""
    if not isinstance(new_password, str) or len(new_password) != 4:
        return jsonify({"error": "Withdrawal password must be exactly 4 characters/digits."}), 400
    if confirm_password != new_password:
        return jsonify({"error": "Withdrawal passwords do not match."}), 400

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT password_hash, withdrawal_password_hash
                FROM users
                WHERE id = %s
                FOR UPDATE;
            """, (user_id,))
            user = cur.fetchone()
            if not user:
                return jsonify({"error": "User account not found."}), 404

            valid_account_password = bool(current_account_password) and check_password_hash(
                user["password_hash"],
                current_account_password,
            )
            current_withdrawal_hash = user.get("withdrawal_password_hash")
            valid_withdrawal_password = (
                bool(current_withdrawal_password)
                and bool(current_withdrawal_hash)
                and check_password_hash(current_withdrawal_hash, current_withdrawal_password)
            )
            if current_withdrawal_hash:
                if not (valid_account_password or valid_withdrawal_password):
                    return jsonify({
                        "error": "Enter your current account password or current withdrawal password."
                    }), 403
            elif not valid_account_password:
                return jsonify({
                    "error": "Enter your current account password to set a withdrawal password."
                }), 403

            cur.execute("""
                UPDATE users
                SET withdrawal_password_hash = %s,
                    withdrawal_password_updated_at = CURRENT_TIMESTAMP
                WHERE id = %s
                RETURNING withdrawal_password_updated_at;
            """, (generate_password_hash(new_password), user_id))
            updated = cur.fetchone()
        conn.commit()
        return jsonify({
            "message": "Withdrawal password updated.",
            "updated_at": dashboard_timestamp(updated["withdrawal_password_updated_at"]),
        })
    finally:
        conn.close()


# ==========================================
# ADMIN API ROUTES (Receipts, Balances, Wallets)
# ==========================================

@app.route("/api/admin/login", methods=["POST"])
def api_admin_login():
    if not verify_admin(request):
        return jsonify({"error": "Invalid admin passcode."}), 401
    return jsonify({"message": "Admin unlocked."})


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
                SELECT d.id, d.user_id, u.full_name, u.email, d.amount, 'plan' AS source_type, d.tier_name,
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
                SELECT w.id, w.user_id, w.deposit_id, w.source_type, w.referral_user_id,
                       u.full_name, u.email, w.amount, w.wallet_address, w.status, w.created_at,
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


@app.route("/api/admin/activity", methods=["GET"])
def api_admin_activity():
    if not verify_admin(request):
        return jsonify({"error": "Unauthorized."}), 401

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT id, event_type, message, created_at
                FROM admin_activity
                ORDER BY created_at DESC, id DESC
                LIMIT 100;
            """)
            activities = cur.fetchall()
            for activity in activities:
                activity["created_at"] = dashboard_timestamp(activity.get("created_at"))
        return jsonify({"activities": activities})
    finally:
        conn.close()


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


@app.route("/api/admin/support/messages/<int:user_id>/<int:message_id>", methods=["DELETE"])
def api_admin_delete_support_message(user_id: int, message_id: int):
    if not verify_admin(request):
        return jsonify({"error": "Unauthorized."}), 401

    conn = get_db()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                DELETE FROM support_messages
                WHERE id = %s AND user_id = %s
                RETURNING id;
            """, (message_id, user_id))
            deleted_message = cur.fetchone()
            if not deleted_message:
                return jsonify({"error": "Support message not found."}), 404
        conn.commit()
        return jsonify({"message": "Support message deleted.", "message_id": message_id})
    finally:
        conn.close()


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
            cur.execute("SELECT * FROM deposits WHERE id = %s FOR UPDATE;", (deposit_id,))
            dep = cur.fetchone()
            if not dep:
                return jsonify({"error": "Deposit record not found."}), 404
            if dep["status"] != "Pending":
                return jsonify({"error": "This deposit receipt has already been reviewed."}), 409

            now = datetime.utcnow()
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
                cur.execute("""
                    UPDATE users
                    SET bonus_balance = bonus_balance + registration_bonus,
                        registration_bonus = 0,
                        bonus_unlocked = TRUE
                    WHERE id = %s
                      AND (registration_bonus > 0 OR bonus_balance > 0);
                """, (dep["user_id"],))

                cur.execute("""
                    SELECT referred_by_user_id, referral_bonus_paid
                    FROM users
                    WHERE id = %s
                    FOR UPDATE;
                """, (dep["user_id"],))
                referee = cur.fetchone()
                if (
                    referee
                    and referee["referred_by_user_id"]
                    and not referee["referral_bonus_paid"]
                ):
                    referral_reward = Decimal("3.00")
                    cur.execute("""
                        UPDATE users SET bonus_balance = bonus_balance + %s
                        WHERE id = %s;
                    """, (referral_reward, referee["referred_by_user_id"]))
                    cur.execute("""
                        UPDATE users SET referral_bonus_paid = TRUE
                        WHERE id = %s AND referral_bonus_paid = FALSE;
                    """, (dep["user_id"],))
                    create_alert(
                        cur,
                        referee["referred_by_user_id"],
                        "Referral Bonus",
                        f"Your referred investor's first approved deposit earned you a ${referral_reward:.2f} bonus.",
                    )
                create_alert(
                    cur,
                    dep["user_id"],
                    f"Deposit Approved â€” {dep['tier_name']} Tier",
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
                SELECT id, user_id, amount, status, bonus_amount, profit_amount,
                       source_type, referral_user_id
                FROM withdrawals
                WHERE id = %s
                FOR UPDATE;
            """, (withdrawal_id,))
            withdrawal = cur.fetchone()
            if not withdrawal:
                return jsonify({"error": "Withdrawal request not found."}), 404
            if withdrawal["status"] != "Pending":
                return jsonify({"error": "This withdrawal request has already been reviewed."}), 409

            if decision == "Approved":
                cur.execute("SELECT id FROM users WHERE id = %s FOR UPDATE;", (withdrawal["user_id"],))
                if not cur.fetchone():
                    return jsonify({"error": "Withdrawal account no longer exists."}), 404
            if decision == "Approved" and withdrawal["bonus_amount"]:
                cur.execute("""
                    UPDATE users
                    SET bonus_balance = bonus_balance - %s
                    WHERE id = %s AND bonus_balance >= %s;
                """, (
                    withdrawal["bonus_amount"],
                    withdrawal["user_id"],
                    withdrawal["bonus_amount"],
                ))
                if cur.rowcount != 1:
                    return jsonify({"error": "The reserved bonus balance is no longer available."}), 409
            cur.execute("""
                UPDATE withdrawals
                SET status = %s, reviewed_at = %s
                WHERE id = %s AND status = 'Pending';
            """, (decision, datetime.utcnow(), withdrawal_id))
            if cur.rowcount != 1:
                return jsonify({"error": "This withdrawal request has already been reviewed."}), 409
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