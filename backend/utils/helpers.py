"""Shared helpers: validation, uploads, order status changes, analytics."""
import os
import random
import re
import uuid
from datetime import datetime

from flask import current_app

from database.db import get_db, query

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$")
PHONE_RE = re.compile(r"^[6-9]\d{9}$")
ORDER_STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"]
PAYMENT_METHODS = ["COD", "UPI", "Card"]


def is_valid_email(value):
    return bool(value and EMAIL_RE.match(value))


def is_valid_phone(value):
    return bool(value and PHONE_RE.match(value))


def public_user(user_id):
    """Return a user without the password hash, plus farmer profile if any."""
    user = query(
        "SELECT id, name, email, role, phone, address, city, state, pincode, is_active, created_at "
        "FROM users WHERE id = ?",
        (user_id,),
        one=True,
    )
    if user and user["role"] == "farmer":
        user["farmer"] = query("SELECT * FROM farmers WHERE user_id = ?", (user_id,), one=True)
    return user


def save_product_image(file_storage):
    """Save an uploaded image and return its public path, or raise ValueError."""
    if not file_storage or not file_storage.filename:
        return None
    ext = file_storage.filename.rsplit(".", 1)[-1].lower() if "." in file_storage.filename else ""
    if ext not in current_app.config["ALLOWED_IMAGE_EXTENSIONS"]:
        raise ValueError("Image must be PNG, JPG, JPEG, WEBP or GIF.")
    folder = current_app.config["PRODUCT_UPLOAD_FOLDER"]
    os.makedirs(folder, exist_ok=True)
    filename = f"{uuid.uuid4().hex}.{ext}"
    file_storage.save(os.path.join(folder, filename))
    return f"/uploads/products/{filename}"


def delete_uploaded_image(path):
    """Delete an image that a farmer uploaded (seed images are kept)."""
    if path and path.startswith("/uploads/products/"):
        full = os.path.join(current_app.config["PRODUCT_UPLOAD_FOLDER"], os.path.basename(path))
        if os.path.exists(full):
            os.remove(full)


def generate_order_code():
    while True:
        code = f"KC{datetime.now():%Y%m%d}{random.randint(1000, 9999)}"
        if not query("SELECT 1 FROM orders WHERE order_code = ?", (code,), one=True):
            return code


def change_order_status(order_id, new_status):
    """Update an order's status. Restores stock when an order is cancelled."""
    if new_status not in ORDER_STATUSES:
        raise ValueError("Invalid order status.")
    order = query("SELECT * FROM orders WHERE id = ?", (order_id,), one=True)
    if not order:
        raise LookupError("Order not found.")
    if order["status"] in ("Delivered", "Cancelled"):
        raise ValueError(f"Order is already {order['status'].lower()} and cannot be changed.")

    db = get_db()
    if new_status == "Cancelled":
        for item in query("SELECT product_id, quantity FROM order_items WHERE order_id = ?", (order_id,)):
            if item["product_id"]:
                db.execute(
                    "UPDATE products SET quantity = quantity + ? WHERE id = ?",
                    (item["quantity"], item["product_id"]),
                )
    payment_status = order["payment_status"]
    if new_status == "Delivered" and order["payment_method"] == "COD":
        payment_status = "Paid"
    if new_status == "Cancelled" and payment_status == "Paid":
        payment_status = "Refunded"
    db.execute(
        "UPDATE orders SET status = ?, payment_status = ?, updated_at = datetime('now','localtime') WHERE id = ?",
        (new_status, payment_status, order_id),
    )
    db.commit()


def attach_items(orders, farmer_id=None):
    """Add an 'items' list to each order dict (optionally only one farmer's items)."""
    for order in orders:
        sql = (
            "SELECT oi.*, p.image, f.farm_name FROM order_items oi "
            "LEFT JOIN products p ON p.id = oi.product_id "
            "LEFT JOIN farmers f ON f.id = oi.farmer_id WHERE oi.order_id = ?"
        )
        args = [order["id"]]
        if farmer_id is not None:
            sql += " AND oi.farmer_id = ?"
            args.append(farmer_id)
        order["items"] = query(sql, args)
    return orders


def last_months(n=6):
    """Return the last n months as ['2026-07', ..., '2026-12']."""
    now = datetime.now()
    months = []
    year, month = now.year, now.month
    for _ in range(n):
        months.append(f"{year:04d}-{month:02d}")
        month -= 1
        if month == 0:
            month, year = 12, year - 1
    return list(reversed(months))


def month_label(key):
    return datetime.strptime(key, "%Y-%m").strftime("%b %Y")
