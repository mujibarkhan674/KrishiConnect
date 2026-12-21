"""Public product catalogue + product create/edit/delete for farmers."""
from flask import Blueprint, g, jsonify, request

from database.db import execute, get_db, query
from utils.auth import auth_required
from utils.helpers import delete_uploaded_image, save_product_image

bp = Blueprint("products", __name__, url_prefix="/api")

PRODUCT_SELECT = (
    "SELECT p.*, c.name AS category_name, c.slug AS category_slug, "
    "f.farm_name, f.district, f.village, f.is_verified, u.name AS farmer_name "
    "FROM products p "
    "JOIN categories c ON c.id = p.category_id "
    "JOIN farmers f ON f.id = p.farmer_id "
    "JOIN users u ON u.id = f.user_id "
)

SORTS = {
    "newest": "p.created_at DESC, p.id DESC",
    "price_asc": "p.price ASC",
    "price_desc": "p.price DESC",
    "name": "p.name COLLATE NOCASE ASC",
    "popular": "(SELECT COALESCE(SUM(oi.quantity),0) FROM order_items oi WHERE oi.product_id = p.id) DESC",
}


@bp.get("/categories")
def categories():
    rows = query(
        "SELECT c.*, (SELECT COUNT(*) FROM products p JOIN farmers f ON f.id = p.farmer_id "
        "JOIN users u ON u.id = f.user_id "
        "WHERE p.category_id = c.id AND p.is_active = 1 AND u.is_active = 1) AS product_count "
        "FROM categories c ORDER BY c.id"
    )
    return jsonify(categories=rows)


@bp.get("/products")
def list_products():
    where = ["p.is_active = 1", "u.is_active = 1"]
    args = []
    search = (request.args.get("search") or "").strip()
    if search:
        where.append("(p.name LIKE ? OR p.description LIKE ? OR f.farm_name LIKE ? OR f.district LIKE ?)")
        args += [f"%{search}%"] * 4
    if request.args.get("category"):
        where.append("c.slug = ?")
        args.append(request.args["category"])
    if request.args.get("organic") == "1":
        where.append("p.is_organic = 1")
    if request.args.get("in_stock") == "1":
        where.append("p.quantity > 0")
    if request.args.get("min_price"):
        where.append("p.price >= ?")
        args.append(float(request.args["min_price"]))
    if request.args.get("max_price"):
        where.append("p.price <= ?")
        args.append(float(request.args["max_price"]))
    if request.args.get("farmer_id"):
        where.append("p.farmer_id = ?")
        args.append(int(request.args["farmer_id"]))
    order_by = SORTS.get(request.args.get("sort"), SORTS["newest"])
    sql = PRODUCT_SELECT + "WHERE " + " AND ".join(where) + f" ORDER BY {order_by}"
    limit = request.args.get("limit", type=int)
    if limit:
        sql += " LIMIT ?"
        args.append(limit)
    return jsonify(products=query(sql, args))


@bp.get("/products/<int:product_id>")
def get_product(product_id):
    product = query(PRODUCT_SELECT + "WHERE p.id = ?", (product_id,), one=True)
    if not product:
        return jsonify(error="Product not found."), 404
    related = query(
        PRODUCT_SELECT + "WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1 AND u.is_active = 1 "
        "ORDER BY RANDOM() LIMIT 4",
        (product["category_id"], product_id),
    )
    return jsonify(product=product, related=related)


def _read_product_form(require_all):
    form = request.form
    errors = []
    name = (form.get("name") or "").strip()
    if require_all or "name" in form:
        if len(name) < 2:
            errors.append("Product name is required.")
    try:
        price = float(form.get("price", 0))
        if price <= 0:
            errors.append("Price must be greater than 0.")
    except ValueError:
        errors.append("Price must be a number.")
        price = 0
    try:
        quantity = int(float(form.get("quantity", 0)))
        if quantity < 0:
            errors.append("Quantity cannot be negative.")
    except ValueError:
        errors.append("Quantity must be a whole number.")
        quantity = 0
    category_id = form.get("category_id", type=int)
    if not category_id or not query("SELECT 1 FROM categories WHERE id = ?", (category_id,), one=True):
        errors.append("Please choose a valid category.")
    values = {
        "name": name,
        "description": (form.get("description") or "").strip(),
        "price": round(price, 2),
        "quantity": quantity,
        "unit": (form.get("unit") or "kg").strip(),
        "category_id": category_id,
        "is_organic": 1 if form.get("is_organic") in ("1", "true", "on") else 0,
        "harvest_date": form.get("harvest_date") or None,
    }
    return values, errors


@bp.post("/products")
@auth_required("farmer")
def create_product():
    values, errors = _read_product_form(require_all=True)
    if errors:
        return jsonify(error=errors[0]), 400
    try:
        image = save_product_image(request.files.get("image"))
    except ValueError as exc:
        return jsonify(error=str(exc)), 400
    product_id = execute(
        "INSERT INTO products (farmer_id, category_id, name, description, price, unit, quantity, image, "
        "is_organic, harvest_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (
            g.farmer["id"],
            values["category_id"],
            values["name"],
            values["description"],
            values["price"],
            values["unit"],
            values["quantity"],
            image,
            values["is_organic"],
            values["harvest_date"],
        ),
    )
    product = query(PRODUCT_SELECT + "WHERE p.id = ?", (product_id,), one=True)
    return jsonify(product=product, message="Product added successfully."), 201


def _owned_product(product_id):
    product = query("SELECT * FROM products WHERE id = ?", (product_id,), one=True)
    if not product:
        return None, (jsonify(error="Product not found."), 404)
    if g.user["role"] == "farmer" and product["farmer_id"] != g.farmer["id"]:
        return None, (jsonify(error="You can only manage your own products."), 403)
    return product, None


@bp.put("/products/<int:product_id>")
@auth_required("farmer", "admin")
def update_product(product_id):
    product, err = _owned_product(product_id)
    if err:
        return err
    values, errors = _read_product_form(require_all=True)
    if errors:
        return jsonify(error=errors[0]), 400
    image = product["image"]
    try:
        new_image = save_product_image(request.files.get("image"))
    except ValueError as exc:
        return jsonify(error=str(exc)), 400
    if new_image:
        delete_uploaded_image(image)
        image = new_image
    execute(
        "UPDATE products SET category_id = ?, name = ?, description = ?, price = ?, unit = ?, quantity = ?, "
        "image = ?, is_organic = ?, harvest_date = ?, updated_at = datetime('now','localtime') WHERE id = ?",
        (
            values["category_id"],
            values["name"],
            values["description"],
            values["price"],
            values["unit"],
            values["quantity"],
            image,
            values["is_organic"],
            values["harvest_date"],
            product_id,
        ),
    )
    product = query(PRODUCT_SELECT + "WHERE p.id = ?", (product_id,), one=True)
    return jsonify(product=product, message="Product updated successfully.")


@bp.delete("/products/<int:product_id>")
@auth_required("farmer", "admin")
def delete_product(product_id):
    product, err = _owned_product(product_id)
    if err:
        return err
    db = get_db()
    db.execute("DELETE FROM products WHERE id = ?", (product_id,))
    db.commit()
    delete_uploaded_image(product["image"])
    return jsonify(message="Product deleted.")
