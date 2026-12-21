"""Shopping cart for customers (stored in the database)."""
from flask import Blueprint, g, jsonify, request

from database.db import execute, query
from utils.auth import auth_required

bp = Blueprint("cart", __name__, url_prefix="/api/cart")


def cart_payload(user_id):
    items = query(
        "SELECT ct.id, ct.product_id, ct.quantity, p.name, p.price, p.unit, p.image, "
        "p.quantity AS stock, p.is_active, f.farm_name, f.district "
        "FROM cart ct JOIN products p ON p.id = ct.product_id "
        "JOIN farmers f ON f.id = p.farmer_id WHERE ct.user_id = ? ORDER BY ct.added_at",
        (user_id,),
    )
    for item in items:
        item["subtotal"] = round(item["price"] * item["quantity"], 2)
    subtotal = round(sum(i["subtotal"] for i in items), 2)
    delivery = 0 if subtotal == 0 or subtotal >= 500 else 40
    return {
        "items": items,
        "count": sum(i["quantity"] for i in items),
        "subtotal": subtotal,
        "delivery_fee": delivery,
        "total": round(subtotal + delivery, 2),
    }


@bp.get("")
@auth_required("customer")
def get_cart():
    return jsonify(cart_payload(g.user["id"]))


@bp.post("")
@auth_required("customer")
def add_to_cart():
    data = request.get_json(silent=True) or {}
    product_id = data.get("product_id")
    qty = int(data.get("quantity") or 1)
    product = query("SELECT * FROM products WHERE id = ? AND is_active = 1", (product_id,), one=True)
    if not product:
        return jsonify(error="Product not available."), 404
    if qty < 1:
        return jsonify(error="Quantity must be at least 1."), 400
    existing = query(
        "SELECT * FROM cart WHERE user_id = ? AND product_id = ?", (g.user["id"], product_id), one=True
    )
    new_qty = qty + (existing["quantity"] if existing else 0)
    if new_qty > product["quantity"]:
        return jsonify(error=f"Only {product['quantity']} {product['unit']} of {product['name']} in stock."), 400
    if existing:
        execute("UPDATE cart SET quantity = ? WHERE id = ?", (new_qty, existing["id"]))
    else:
        execute(
            "INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)", (g.user["id"], product_id, qty)
        )
    return jsonify(cart=cart_payload(g.user["id"]), message=f"{product['name']} added to cart.")


@bp.put("/<int:product_id>")
@auth_required("customer")
def update_item(product_id):
    qty = int((request.get_json(silent=True) or {}).get("quantity") or 0)
    product = query("SELECT * FROM products WHERE id = ?", (product_id,), one=True)
    if not product:
        return jsonify(error="Product not found."), 404
    if qty < 1:
        return jsonify(error="Quantity must be at least 1."), 400
    if qty > product["quantity"]:
        return jsonify(error=f"Only {product['quantity']} {product['unit']} in stock."), 400
    execute("UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?", (qty, g.user["id"], product_id))
    return jsonify(cart=cart_payload(g.user["id"]))


@bp.delete("/<int:product_id>")
@auth_required("customer")
def remove_item(product_id):
    execute("DELETE FROM cart WHERE user_id = ? AND product_id = ?", (g.user["id"], product_id))
    return jsonify(cart=cart_payload(g.user["id"]), message="Item removed from cart.")


@bp.delete("")
@auth_required("customer")
def clear_cart():
    execute("DELETE FROM cart WHERE user_id = ?", (g.user["id"],))
    return jsonify(cart=cart_payload(g.user["id"]))
