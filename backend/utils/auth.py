"""Token based authentication and role checks."""
from functools import wraps

from flask import current_app, g, jsonify, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

from database.db import query


def _serializer():
    return URLSafeTimedSerializer(current_app.config["SECRET_KEY"], salt="kc-auth")


def make_token(user):
    return _serializer().dumps({"uid": user["id"], "role": user["role"]})


def _user_from_request():
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return None
    try:
        data = _serializer().loads(header[7:], max_age=current_app.config["TOKEN_MAX_AGE"])
    except (BadSignature, SignatureExpired):
        return None
    return query("SELECT * FROM users WHERE id = ?", (data.get("uid"),), one=True)


def auth_required(*roles):
    """Protect a route. Pass roles, e.g. @auth_required('farmer', 'admin')."""

    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            user = _user_from_request()
            if not user:
                return jsonify(error="Please log in to continue."), 401
            if not user["is_active"]:
                return jsonify(error="Your account has been deactivated by the admin."), 403
            if roles and user["role"] not in roles:
                return jsonify(error="You do not have permission for this action."), 403
            g.user = user
            if user["role"] == "farmer":
                g.farmer = query("SELECT * FROM farmers WHERE user_id = ?", (user["id"],), one=True)
            return fn(*args, **kwargs)

        return wrapper

    return decorator
