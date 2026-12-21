"""
KRISHICONNECT - Online Farmer Marketplace
Flask REST API entry point.

Run:  python app.py      ->  http://localhost:5001
"""
import os

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from config import Config
from database.db import close_db
from database.init_db import init_db
from routes import admin, auth, cart, farmer, orders, products


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app)

    if not os.path.exists(app.config["DATABASE_PATH"]):
        print("Database not found - creating it with demo data...")
        init_db()

    for module in (auth, products, cart, orders, farmer, admin):
        app.register_blueprint(module.bp)
    app.teardown_appcontext(close_db)

    @app.get("/api/health")
    def health():
        return jsonify(status="ok", app="KrishiConnect API")

    @app.get("/uploads/<path:filename>")
    def uploads(filename):
        return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

    # If the React app has been built (npm run build), serve it from Flask too,
    # so the whole project can be demonstrated from a single server.
    dist = app.config["FRONTEND_DIST"]

    @app.get("/")
    @app.get("/<path:path>")
    def frontend(path=""):
        if path.startswith("api/"):
            return jsonify(error="API route not found."), 404
        if not os.path.isdir(dist):
            return jsonify(message="KrishiConnect API is running. Start the React app with 'npm run dev' in frontend/."), 200
        if path and os.path.exists(os.path.join(dist, path)):
            return send_from_directory(dist, path)
        return send_from_directory(dist, "index.html")

    @app.errorhandler(HTTPException)
    def http_error(exc):
        if exc.code == 413:
            return jsonify(error="Image is too large. Maximum size is 5 MB."), 413
        return jsonify(error=exc.description), exc.code

    @app.errorhandler(Exception)
    def server_error(exc):
        app.logger.exception(exc)
        return jsonify(error="Something went wrong on the server."), 500

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=Config.PORT, debug=True)
