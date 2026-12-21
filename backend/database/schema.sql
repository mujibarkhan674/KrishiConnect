-- =============================================================
-- KRISHICONNECT - Online Farmer Marketplace
-- SQLite database schema
-- =============================================================
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS cart;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS farmers;
DROP TABLE IF EXISTS users;

-- 1. USERS: every account (admin, farmer, customer)
CREATE TABLE users (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT    NOT NULL,
    email          TEXT    NOT NULL UNIQUE,
    password_hash  TEXT    NOT NULL,
    role           TEXT    NOT NULL CHECK (role IN ('admin', 'farmer', 'customer')),
    phone          TEXT,
    address        TEXT,
    city           TEXT,
    state          TEXT    DEFAULT 'West Bengal',
    pincode        TEXT,
    is_active      INTEGER NOT NULL DEFAULT 1,
    created_at     TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 2. FARMERS: extra profile for users with role = 'farmer' (1 : 1 with users)
CREATE TABLE farmers (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id          INTEGER NOT NULL UNIQUE,
    farm_name        TEXT    NOT NULL,
    village          TEXT,
    district         TEXT,
    state            TEXT    DEFAULT 'West Bengal',
    farm_size_acres  REAL,
    farming_type     TEXT,
    bio              TEXT,
    is_verified      INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- 3. CATEGORIES: product categories
CREATE TABLE categories (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT NOT NULL UNIQUE,
    slug         TEXT NOT NULL UNIQUE,
    icon         TEXT,
    description  TEXT
);

-- 4. PRODUCTS: items listed by farmers (farmer 1 : N products, category 1 : N products)
CREATE TABLE products (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    farmer_id     INTEGER NOT NULL,
    category_id   INTEGER NOT NULL,
    name          TEXT    NOT NULL,
    description   TEXT,
    price         REAL    NOT NULL CHECK (price > 0),
    unit          TEXT    NOT NULL DEFAULT 'kg',
    quantity      INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    image         TEXT,
    is_organic    INTEGER NOT NULL DEFAULT 0,
    is_active     INTEGER NOT NULL DEFAULT 1,
    harvest_date  TEXT,
    created_at    TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at    TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (farmer_id)   REFERENCES farmers (id)    ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories (id)
);

-- 5. CART: products a customer intends to buy (customer M : N products)
CREATE TABLE cart (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL,
    product_id  INTEGER NOT NULL,
    quantity    INTEGER NOT NULL CHECK (quantity > 0),
    added_at    TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    UNIQUE (user_id, product_id),
    FOREIGN KEY (user_id)    REFERENCES users (id)    ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
);

-- 6. ORDERS: one row per checkout (customer 1 : N orders)
CREATE TABLE orders (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code        TEXT    NOT NULL UNIQUE,
    customer_id       INTEGER NOT NULL,
    total_amount      REAL    NOT NULL,
    status            TEXT    NOT NULL DEFAULT 'Pending'
                      CHECK (status IN ('Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled')),
    payment_method    TEXT    NOT NULL DEFAULT 'COD',
    payment_status    TEXT    NOT NULL DEFAULT 'Pending',
    shipping_name     TEXT    NOT NULL,
    shipping_phone    TEXT    NOT NULL,
    shipping_address  TEXT    NOT NULL,
    notes             TEXT,
    created_at        TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at        TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (customer_id) REFERENCES users (id) ON DELETE CASCADE
);

-- 7. ORDER_ITEMS: products inside an order (order 1 : N items)
--    product name/price are copied so history survives product deletion.
CREATE TABLE order_items (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id      INTEGER NOT NULL,
    product_id    INTEGER,
    farmer_id     INTEGER,
    product_name  TEXT    NOT NULL,
    unit          TEXT    NOT NULL DEFAULT 'kg',
    price         REAL    NOT NULL,
    quantity      INTEGER NOT NULL CHECK (quantity > 0),
    subtotal      REAL    NOT NULL,
    FOREIGN KEY (order_id)   REFERENCES orders (id)   ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE SET NULL,
    FOREIGN KEY (farmer_id)  REFERENCES farmers (id)  ON DELETE SET NULL
);

CREATE INDEX idx_products_category ON products (category_id);
CREATE INDEX idx_products_farmer   ON products (farmer_id);
CREATE INDEX idx_orders_customer   ON orders (customer_id);
CREATE INDEX idx_items_order       ON order_items (order_id);
CREATE INDEX idx_items_farmer      ON order_items (farmer_id);
