"""Admin dashboard: statistics and management of users, products and orders."""
from flask import Blueprint, g, jsonify, request

from database.db import execute, query
from routes.products import PRODUCT_SELECT
from utils.auth import auth_required
from utils.helpers import ORDER_STATUSES, attach_items, change_order_status, last_months, month_label

bp = Blueprint("admin", __name__, url_prefix="/api/admin")


@bp.get("/stats")
@auth_required("admin")
def stats():
    count = lambda sql, args=(): query(sql, args, one=True)["n"]  # noqa: E731
    valid = "status != 'Cancelled'"
    monthly_rows = query(
        f"SELECT strftime('%Y-%m', created_at) AS month, SUM(total_amount) AS revenue, COUNT(*) AS orders "
        f"FROM orders WHERE {valid} GROUP BY month"
    )
    by_month = {r["month"]: r for r in monthly_rows}
    monthly = [
        {
            "month": month_label(m),
            "revenue": round(by_month.get(m, {}).get("revenue") or 0, 2),
            "orders": by_month.get(m, {}).get("orders") or 0,
        }
        for m in last_months(6)
    ]
    category_sales = query(
        "SELECT c.name, COALESCE((SELECT SUM(oi.subtotal) FROM order_items oi "
        "JOIN products p ON p.id = oi.product_id JOIN orders o ON o.id = oi.order_id "
        "WHERE p.category_id = c.id AND o.status != 'Cancelled'), 0) AS revenue "
        "FROM categories c ORDER BY c.id"
    )
    status_rows = query("SELECT status, COUNT(*) AS n FROM orders GROUP BY status")
    top_farmers = query(
        "SELECT f.farm_name, u.name, f.district, SUM(oi.subtotal) AS revenue FROM order_items oi "
        "JOIN orders o ON o.id = oi.order_id JOIN farmers f ON f.id = oi.farmer_id "
        "JOIN users u ON u.id = f.user_id WHERE o.status != 'Cancelled' "
        "GROUP BY f.id ORDER BY revenue DESC LIMIT 5"
    )
    recent = query(
        "SELECT o.*, u.name AS customer_name FROM orders o JOIN users u ON u.id = o.customer_id "
        "ORDER BY o.created_at DESC, o.id DESC LIMIT 6"
    )
    return jsonify(
        farmers=count("SELECT COUNT(*) AS n FROM users WHERE role = 'farmer'"),
        customers=count("SELECT COUNT(*) AS n FROM users WHERE role = 'customer'"),
        products=count("SELECT COUNT(*) AS n FROM products"),
        orders=count("SELECT COUNT(*) AS n FROM orders"),
        revenue=round(query(f"SELECT COALESCE(SUM(total_amount),0) AS n FROM orders WHERE {valid}", one=True)["n"], 2),
        pending_orders=count("SELECT COUNT(*) AS n FROM orders WHERE status = 'Pending'"),
        monthly=monthly,
        category_sales=category_sales,
        status_breakdown={r["status"]: r["n"] for r in status_rows},
        top_farmers=top_farmers,
        recent_orders=recent,
    )


@bp.get("/users")
@auth_required("admin")
def users():
    role = request.args.get("role")
    sql = (
        "SELECT u.id, u.name, u.email, u.role, u.phone, u.city, u.is_active, u.created_at, "
        "f.id AS farmer_id, f.farm_name, f.district, f.is_verified, "
        "(SELECT COUNT(*) FROM orders o WHERE o.customer_id = u.id) AS order_count, "
        "(SELECT COUNT(*) FROM products p WHERE p.farmer_id = f.id) AS product_count "
        "FROM users u LEFT JOIN farmers f ON f.user_id = u.id"
    )
    args = []
    if role:
        sql += " WHERE u.role = ?"
        args.append(role)
    sql += " ORDER BY u.created_at DESC, u.id DESC"
    return jsonify(users=query(sql, args))


@bp.put("/users/<int:user_id>/toggle")
@auth_required("admin")
def toggle_user(user_id):
    user = query("SELECT * FROM users WHERE id = ?", (user_id,), one=True)
    if not user:
        return jsonify(error="User not found."), 404
    if user["role"] == "admin":
        return jsonify(error="Admin accounts cannot be deactivated."), 400
    execute("UPDATE users SET is_active = ? WHERE id = ?", (0 if user["is_active"] else 1, user_id))
    return jsonify(message=f"{user['name']} has been {'deactivated' if user['is_active'] else 'activated'}.")


@bp.put("/farmers/<int:farmer_id>/verify")
@auth_required("admin")
def verify_farmer(farmer_id):
    farmer = query("SELECT * FROM farmers WHERE id = ?", (farmer_id,), one=True)
    if not farmer:
        return jsonify(error="Farmer not found."), 404
    execute("UPDATE farmers SET is_verified = ? WHERE id = ?", (0 if farmer["is_verified"] else 1, farmer_id))
    return jsonify(message=f"{farmer['farm_name']} {'unverified' if farmer['is_verified'] else 'verified'}.")


@bp.delete("/users/<int:user_id>")
@auth_required("admin")
def delete_user(user_id):
    user = query("SELECT * FROM users WHERE id = ?", (user_id,), one=True)
    if not user:
        return jsonify(error="User not found."), 404
    if user["role"] == "admin" or user_id == g.user["id"]:
        return jsonify(error="Admin accounts cannot be deleted."), 400
    execute("DELETE FROM users WHERE id = ?", (user_id,))
    return jsonify(message=f"{user['name']} deleted.")


@bp.get("/products")
@auth_required("admin")
def products():
    rows = query(PRODUCT_SELECT + "ORDER BY p.created_at DESC, p.id DESC")
    return jsonify(products=rows)


@bp.put("/products/<int:product_id>/toggle")
@auth_required("admin")
def toggle_product(product_id):
    product = query("SELECT * FROM products WHERE id = ?", (product_id,), one=True)
    if not product:
        return jsonify(error="Product not found."), 404
    execute("UPDATE products SET is_active = ? WHERE id = ?", (0 if product["is_active"] else 1, product_id))
    return jsonify(message=f"{product['name']} is now {'hidden' if product['is_active'] else 'visible'}.")


@bp.get("/orders")
@auth_required("admin")
def orders():
    status = request.args.get("status")
    sql = "SELECT o.*, u.name AS customer_name, u.email AS customer_email FROM orders o JOIN users u ON u.id = o.customer_id"
    args = []
    if status:
        sql += " WHERE o.status = ?"
        args.append(status)
    sql += " ORDER BY o.created_at DESC, o.id DESC"
    return jsonify(orders=attach_items(query(sql, args)))


@bp.put("/orders/<int:order_id>/status")
@auth_required("admin")
def order_status(order_id):
    new_status = (request.get_json(silent=True) or {}).get("status")
    if new_status not in ORDER_STATUSES:
        return jsonify(error="Invalid status."), 400
    try:
        change_order_status(order_id, new_status)
    except LookupError as exc:
        return jsonify(error=str(exc)), 404
    except ValueError as exc:
        return jsonify(error=str(exc)), 400
    return jsonify(message=f"Order marked as {new_status}.")
