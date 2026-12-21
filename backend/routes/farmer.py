"""Farmer dashboard: own products, incoming orders, sales statistics."""
from flask import Blueprint, g, jsonify, request

from database.db import query
from routes.products import PRODUCT_SELECT
from utils.auth import auth_required
from utils.helpers import attach_items, change_order_status, last_months, month_label

bp = Blueprint("farmer", __name__, url_prefix="/api/farmer")

# Status a farmer may move an order to, from its current status.
NEXT_STATUS = {
    "Pending": ["Confirmed", "Cancelled"],
    "Confirmed": ["Shipped", "Cancelled"],
    "Shipped": ["Delivered"],
}


@bp.get("/products")
@auth_required("farmer")
def my_products():
    rows = query(
        PRODUCT_SELECT + "WHERE p.farmer_id = ? ORDER BY p.created_at DESC, p.id DESC", (g.farmer["id"],)
    )
    for row in rows:
        row["units_sold"] = query(
            "SELECT COALESCE(SUM(oi.quantity),0) AS n FROM order_items oi JOIN orders o ON o.id = oi.order_id "
            "WHERE oi.product_id = ? AND o.status != 'Cancelled'",
            (row["id"],),
            one=True,
        )["n"]
    return jsonify(products=rows)


@bp.get("/orders")
@auth_required("farmer")
def my_orders():
    status = request.args.get("status")
    sql = (
        "SELECT DISTINCT o.*, u.name AS customer_name, u.email AS customer_email FROM orders o "
        "JOIN order_items oi ON oi.order_id = o.id JOIN users u ON u.id = o.customer_id "
        "WHERE oi.farmer_id = ?"
    )
    args = [g.farmer["id"]]
    if status:
        sql += " AND o.status = ?"
        args.append(status)
    sql += " ORDER BY o.created_at DESC, o.id DESC"
    orders = attach_items(query(sql, args), g.farmer["id"])
    for order in orders:
        order["farmer_total"] = round(sum(i["subtotal"] for i in order["items"]), 2)
        order["next_statuses"] = NEXT_STATUS.get(order["status"], [])
    return jsonify(orders=orders)


@bp.put("/orders/<int:order_id>/status")
@auth_required("farmer")
def update_status(order_id):
    new_status = (request.get_json(silent=True) or {}).get("status")
    if not query(
        "SELECT 1 FROM order_items WHERE order_id = ? AND farmer_id = ?", (order_id, g.farmer["id"]), one=True
    ):
        return jsonify(error="Order not found."), 404
    current = query("SELECT status FROM orders WHERE id = ?", (order_id,), one=True)["status"]
    if new_status not in NEXT_STATUS.get(current, []):
        return jsonify(error=f"Cannot change a {current} order to {new_status}."), 400
    try:
        change_order_status(order_id, new_status)
    except (ValueError, LookupError) as exc:
        return jsonify(error=str(exc)), 400
    return jsonify(message=f"Order marked as {new_status}.")


@bp.get("/stats")
@auth_required("farmer")
def stats():
    fid = g.farmer["id"]
    valid = "o.status != 'Cancelled'"
    products = query(
        "SELECT COUNT(*) AS total, COALESCE(SUM(quantity),0) AS stock, "
        "SUM(CASE WHEN quantity = 0 THEN 1 ELSE 0 END) AS out_of_stock, "
        "SUM(CASE WHEN quantity BETWEEN 1 AND 10 THEN 1 ELSE 0 END) AS low_stock "
        "FROM products WHERE farmer_id = ?",
        (fid,),
        one=True,
    )
    sales = query(
        f"SELECT COUNT(DISTINCT o.id) AS orders, COALESCE(SUM(oi.subtotal),0) AS revenue, "
        f"COALESCE(SUM(oi.quantity),0) AS units FROM order_items oi JOIN orders o ON o.id = oi.order_id "
        f"WHERE oi.farmer_id = ? AND {valid}",
        (fid,),
        one=True,
    )
    pending = query(
        "SELECT COUNT(DISTINCT o.id) AS n FROM orders o JOIN order_items oi ON oi.order_id = o.id "
        "WHERE oi.farmer_id = ? AND o.status = 'Pending'",
        (fid,),
        one=True,
    )["n"]
    monthly_rows = query(
        f"SELECT strftime('%Y-%m', o.created_at) AS month, SUM(oi.subtotal) AS revenue, "
        f"COUNT(DISTINCT o.id) AS orders FROM order_items oi JOIN orders o ON o.id = oi.order_id "
        f"WHERE oi.farmer_id = ? AND {valid} GROUP BY month",
        (fid,),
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
    top_products = query(
        f"SELECT oi.product_name AS name, SUM(oi.quantity) AS units, SUM(oi.subtotal) AS revenue "
        f"FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE oi.farmer_id = ? AND {valid} "
        f"GROUP BY oi.product_name ORDER BY revenue DESC LIMIT 5",
        (fid,),
    )
    status_rows = query(
        "SELECT o.status, COUNT(DISTINCT o.id) AS n FROM orders o JOIN order_items oi ON oi.order_id = o.id "
        "WHERE oi.farmer_id = ? GROUP BY o.status",
        (fid,),
    )
    return jsonify(
        products=products,
        orders=sales["orders"],
        revenue=round(sales["revenue"], 2),
        units_sold=sales["units"],
        pending_orders=pending,
        monthly=monthly,
        top_products=top_products,
        status_breakdown={r["status"]: r["n"] for r in status_rows},
    )
