"""Application configuration for the KrishiConnect backend."""
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


class Config:
    # Used to sign login tokens. Change it for any real deployment.
    SECRET_KEY = os.environ.get("KC_SECRET_KEY", "krishiconnect-dev-secret-change-me")
    DATABASE_PATH = os.path.join(BASE_DIR, "database", "krishiconnect.db")
    UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
    PRODUCT_UPLOAD_FOLDER = os.path.join(UPLOAD_FOLDER, "products")
    ALLOWED_IMAGE_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "gif"}
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024  # 5 MB upload limit
    TOKEN_MAX_AGE = 7 * 24 * 60 * 60  # login stays valid for 7 days
    FRONTEND_DIST = os.path.join(os.path.dirname(BASE_DIR), "frontend", "dist")
    PORT = int(os.environ.get("KC_PORT", 5001))  # 5000 is used by AirPlay on macOS
