"""Application configuration for the KrishiConnect backend."""
import os
import secrets

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def _secret_key():
    """KC_SECRET_KEY from the environment, else a random key kept in
    backend/instance/secret_key so it survives restarts but is never in git."""
    if os.environ.get("KC_SECRET_KEY"):
        return os.environ["KC_SECRET_KEY"]
    path = os.path.join(BASE_DIR, "instance", "secret_key")
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w") as f:
            f.write(secrets.token_hex(32))
    with open(path) as f:
        return f.read().strip()


class Config:
    # Used to sign login tokens. Change it for any real deployment.
    SECRET_KEY = _secret_key()
    DATABASE_PATH = os.path.join(BASE_DIR, "database", "krishiconnect.db")
    UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
    PRODUCT_UPLOAD_FOLDER = os.path.join(UPLOAD_FOLDER, "products")
    ALLOWED_IMAGE_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "gif"}
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024  # 5 MB upload limit
    TOKEN_MAX_AGE = 7 * 24 * 60 * 60  # login stays valid for 7 days
    FRONTEND_DIST = os.path.join(os.path.dirname(BASE_DIR), "frontend", "dist")
    PORT = int(os.environ.get("KC_PORT", 5001))  # 5000 is used by AirPlay on macOS
