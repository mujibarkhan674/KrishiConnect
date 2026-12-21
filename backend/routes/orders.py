"""Checkout (simulated payment) and customer order history."""
from flask import Blueprint, g, jsonify, request

from database.db import get_db, query
from routes.cart import cart_payload
from utils.auth import auth_required
from utils.helpers import (
    PAYMENT_METHODS,
    attach_items,
    change_order_status,
    generate_order_code,
    is_valid_phone,
)

bp = Blueprint("orders", __name__, url_prefix="/api/orders")


@bp.post("")
@auth_required("customer")
def place_order():
    data = request.get_json(silent=True) or {}
    name = (data.get("shipping_name") or "").strip()
    phone = (data.get("shipping_phone") or "").strip()
    address = (data.get("shipping_address") or "").strip()
    method = data.get("payment_method") or "COD"
    if len(name) < 3:
        return jsonify(error="Enter the receiver's full name."), 400
    if not is_valid_phone(phone):
        return jsonify(error="Enter a valid 10-digit mobile number."), 400
    if len(address) < 10:
        return jsonify(error="Enter a complete delivery address."), 400
    if method not in PAYMENT_METHODS:
        return jsonify(error="Choose a valid payment method."), 400

    cart = cart_payload(g.user["id"])
    if not cart["items"]:
        return jsonify(error="Your cart is empty."), 400
    for item in cart["items"]:
        if not item["is_active"]:
            return jsonify(error=f"{item['name']} is no longer available. Please remove it."), 400
        if item["quantity"] > item["stock"]:
            return jsonify(error=f"Only {item['stock']} {item['unit']} of {item['name']} left in stock."), 400

    db = get_db()
    code = generate_order_code()
    # Simulated payment: online methods are marked paid instantly, COD is paid on delivery.
    payment_status = "Pending" if method == "COD" else "Paid"
    try:
        cur = db.execute(
            "INSERT INTO orders (order_code, customer_id, total_amount, payment_method, payment_status, "
            "shipping_name, shipping_phone, shipping_address, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (code, g.user["id"], cart["total"], method, payment_status, name, phone, address,
             (data.get("notes") or "").strip()),
        )
        order_id = cur.lastrowid
        for item in cart["items"]:
            farmer_id = db.execute("SELECT farmer_id FROM products WHERE id = ?", (item["product_id"],)).fetchone()[0]
            db.execute(
                "INSERT INTO order_items (order_id, product_id, farmer_id, product_name, unit, price, quantity, subtotal) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (order_id, item["product_id"], farmer_id, item["name"], item["unit"], item["price"],
                 item["quantity"], item["subtotal"]),
            )
            db.execute(
                "UPDATE products SET quantity = quantity - ? WHERE id = ?", (item["quantity"], item["product_id"])
            )
        db.execute("DELETE FROM cart WHERE user_id = ?", (g.user["id"],))
        db.commit()
    except Exception:
        db.rollback()
        raise
    order = attach_items([query("SELECT * FROM orders WHERE id = ?", (order_id,), one=True)])[0]
    return jsonify(order=order, message=f"Order {code} placed successfully!"), 201


@bp.get("")
@auth_required("customer")
def my_orders():
    orders = query("SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC, id DESC", (g.user["id"],))
    return jsonify(orders=attach_items(orders))


@bp.get("/<code>")
@auth_required()
def get_order(code):
    order = query(
        "SELECT o.*, u.name AS customer_name, u.email AS customer_email FROM orders o "
        "JOIN users u ON u.id = o.customer_id WHERE o.order_code = ?",
        (code,),
        one=True,
    )
    if not order:
        return jsonify(error="Order not found."), 404
    role = g.user["role"]
    if role == "customer" and order["customer_id"] != g.user["id"]:
        return jsonify(error="Order not found."), 404
    farmer_id = None
    if role == "farmer":
        farmer_id = g.farmer["id"]
        if not query("SELECT 1 FROM order_items WHERE order_id = ? AND farmer_id = ?", (order["id"], farmer_id), one=True):
            return jsonify(error="Order not found."), 404
    return jsonify(order=attach_items([order], farmer_id)[0])


@bp.put("/<int:order_id>/cancel")
@auth_required("customer")
def cancel_order(order_id):
    order = query("SELECT * FROM orders WHERE id = ? AND customer_id = ?", (order_id, g.user["id"]), one=True)
    if not order:
        return jsonify(error="Order not found."), 404
    if order["status"] != "Pending":
        return jsonify(error="Only pending orders can be cancelled."), 400
    change_order_status(order_id, "Cancelled")
    return jsonify(message=f"Order {order['order_code']} cancelled.")
