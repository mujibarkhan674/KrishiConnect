"""Registration, login, profile."""
from flask import Blueprint, g, jsonify, request
from werkzeug.security import check_password_hash, generate_password_hash

from database.db import execute, get_db, query
from utils.auth import auth_required, make_token
from utils.helpers import is_valid_email, is_valid_phone, public_user

bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@bp.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    role = data.get("role") or "customer"
    phone = (data.get("phone") or "").strip()

    errors = {}
    if len(name) < 3:
        errors["name"] = "Name must be at least 3 characters."
    if not is_valid_email(email):
        errors["email"] = "Enter a valid email address."
    if len(password) < 6:
        errors["password"] = "Password must be at least 6 characters."
    if role not in ("farmer", "customer"):
        errors["role"] = "Role must be farmer or customer."
    if not is_valid_phone(phone):
        errors["phone"] = "Enter a valid 10-digit Indian mobile number."
    if role == "farmer" and len((data.get("farm_name") or "").strip()) < 3:
        errors["farm_name"] = "Farm name is required for farmers."
    if not errors.get("email") and query("SELECT 1 FROM users WHERE email = ?", (email,), one=True):
        errors["email"] = "An account with this email already exists."
    if errors:
        return jsonify(error=next(iter(errors.values())), fields=errors), 400

    db = get_db()
    cur = db.execute(
        "INSERT INTO users (name, email, password_hash, role, phone, address, city, pincode) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (
            name,
            email,
            generate_password_hash(password),
            role,
            phone,
            (data.get("address") or "").strip(),
            (data.get("city") or "").strip(),
            (data.get("pincode") or "").strip(),
        ),
    )
    user_id = cur.lastrowid
    if role == "farmer":
        db.execute(
            "INSERT INTO farmers (user_id, farm_name, village, district, farm_size_acres, farming_type, bio) "
            "VALUES (?, ?, ?, ?, ?, ?, ?)",
            (
                user_id,
                data["farm_name"].strip(),
                (data.get("village") or "").strip(),
                (data.get("district") or "").strip(),
                float(data.get("farm_size_acres") or 0) or None,
                (data.get("farming_type") or "").strip(),
                (data.get("bio") or "").strip(),
            ),
        )
    db.commit()
    user = public_user(user_id)
    return jsonify(token=make_token(user), user=user, message="Registration successful!"), 201


@bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    if not email or not password:
        return jsonify(error="Email and password are required."), 400
    user = query("SELECT * FROM users WHERE email = ?", (email,), one=True)
    if not user or not check_password_hash(user["password_hash"], password):
        return jsonify(error="Invalid email or password."), 401
    if not user["is_active"]:
        return jsonify(error="Your account has been deactivated. Contact the admin."), 403
    return jsonify(token=make_token(user), user=public_user(user["id"]), message=f"Welcome back, {user['name']}!")


@bp.get("/me")
@auth_required()
def me():
    return jsonify(user=public_user(g.user["id"]))


@bp.put("/profile")
@auth_required()
def update_profile():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    phone = (data.get("phone") or "").strip()
    if len(name) < 3:
        return jsonify(error="Name must be at least 3 characters."), 400
    if not is_valid_phone(phone):
        return jsonify(error="Enter a valid 10-digit Indian mobile number."), 400
    db = get_db()
    db.execute(
        "UPDATE users SET name = ?, phone = ?, address = ?, city = ?, pincode = ? WHERE id = ?",
        (
            name,
            phone,
            (data.get("address") or "").strip(),
            (data.get("city") or "").strip(),
            (data.get("pincode") or "").strip(),
            g.user["id"],
        ),
    )
    if g.user["role"] == "farmer":
        farm = data.get("farmer") or {}
        if len((farm.get("farm_name") or "").strip()) < 3:
            return jsonify(error="Farm name is required."), 400
        db.execute(
            "UPDATE farmers SET farm_name = ?, village = ?, district = ?, farm_size_acres = ?, "
            "farming_type = ?, bio = ? WHERE user_id = ?",
            (
                farm["farm_name"].strip(),
                (farm.get("village") or "").strip(),
                (farm.get("district") or "").strip(),
                float(farm.get("farm_size_acres") or 0) or None,
                (farm.get("farming_type") or "").strip(),
                (farm.get("bio") or "").strip(),
                g.user["id"],
            ),
        )
    db.commit()
    return jsonify(user=public_user(g.user["id"]), message="Profile updated.")


@bp.put("/change-password")
@auth_required()
def change_password():
    data = request.get_json(silent=True) or {}
    if not check_password_hash(g.user["password_hash"], data.get("current_password") or ""):
        return jsonify(error="Current password is incorrect."), 400
    new = data.get("new_password") or ""
    if len(new) < 6:
        return jsonify(error="New password must be at least 6 characters."), 400
    execute("UPDATE users SET password_hash = ? WHERE id = ?", (generate_password_hash(new), g.user["id"]))
    return jsonify(message="Password changed successfully.")
