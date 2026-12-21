"""
Create the KrishiConnect SQLite database and fill it with demo data.

Run from the backend folder:   python database/init_db.py
WARNING: this deletes all existing data and starts fresh.
"""
import os
import random
import sqlite3
import sys
from datetime import datetime, timedelta

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from werkzeug.security import generate_password_hash  # noqa: E402

from config import Config  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
SEED_IMAGE_DIR = os.path.join(Config.UPLOAD_FOLDER, "seed")

# ---------------------------------------------------------------- categories
# (name, slug, icon, description, gradient light, gradient dark)
CATEGORIES = [
    ("Vegetables", "vegetables", "🥦", "Farm-fresh seasonal vegetables harvested daily.", "#eef8ee", "#a5d6a7"),
    ("Fruits", "fruits", "🥭", "Juicy fruits from the orchards of Bengal.", "#fff8e1", "#ffcc80"),
    ("Rice and Grains", "rice-grains", "🌾", "Aromatic rice and wholesome grains.", "#fffbea", "#e6d29a"),
    ("Pulses", "pulses", "🫘", "Protein-rich dals, cleaned and sorted.", "#f6efe9", "#d7b899"),
    ("Organic Products", "organic", "🌿", "Certified chemical-free produce.", "#f1f8e9", "#aed581"),
    ("Dairy Products", "dairy", "🥛", "Fresh milk, paneer, ghee and curd.", "#e8f4fd", "#90caf9"),
]

# ------------------------------------------------------------------- farmers
# (name, email, phone, farm_name, village, district, acres, farming_type, bio)
FARMERS = [
    ("Ramesh Mondal", "farmer@krishiconnect.in", "9733012345", "Mondal Krishi Farm", "Haringhata", "Nadia", 4.5,
     "Vegetable farming", "Third-generation vegetable grower from Nadia supplying fresh produce to Kolkata markets."),
    ("Sukanta Ghosh", "sukanta.ghosh@krishiconnect.in", "9832011122", "Ghosh Dairy & Agro", "Singur", "Hooghly", 6.0,
     "Dairy and mixed farming", "Runs a 40-cow dairy and grows potatoes in the fertile fields of Singur."),
    ("Anjali Das", "anjali.das@krishiconnect.in", "9564023456", "Annapurna Rice Fields", "Memari", "Purba Bardhaman", 12.0,
     "Paddy cultivation", "Grows Gobindobhog and Miniket rice in the rice bowl of Bengal."),
    ("Bikash Roy", "bikash.roy@krishiconnect.in", "9474034567", "Malda Mango Orchard", "English Bazar", "Malda", 8.0,
     "Horticulture", "Family orchard famous for Himsagar and Langra mangoes and lychees."),
    ("Pemba Sherpa", "pemba.sherpa@krishiconnect.in", "9933045678", "Himalayan Organic Gardens", "Mirik", "Darjeeling", 3.5,
     "Organic farming", "Certified organic grower of tea, ginger, oranges and hill produce."),
    ("Rahima Bibi", "rahima.bibi@krishiconnect.in", "9002056789", "Padma Pulse Farm", "Berhampore", "Murshidabad", 5.0,
     "Pulses and oilseeds", "Women-led farm producing pulses and cold-pressed mustard oil."),
]

# ----------------------------------------------------------------- customers
# (name, email, phone, address, city, pincode)
CUSTOMERS = [
    ("Priya Sharma", "customer@krishiconnect.in", "9830098300", "12B, Lake Town, Block A", "Kolkata", "700089"),
    ("Arjun Banerjee", "arjun.banerjee@gmail.com", "9831122334", "45, G.T. Road, Shibpur", "Howrah", "711102"),
    ("Sneha Chatterjee", "sneha.c@gmail.com", "9874455667", "BD-112, Sector 1, Salt Lake", "Kolkata", "700064"),
    ("Rohit Sen", "rohit.sen@gmail.com", "9800776655", "City Centre, Street 14", "Durgapur", "713216"),
]

# ------------------------------------------------------------------ products
# (name, category slug, farmer index, price, unit, qty, organic, emoji, description)
PRODUCTS = [
    ("Fresh Red Tomatoes", "vegetables", 0, 40, "kg", 180, 0, "🍅", "Firm, juicy desi tomatoes picked at peak ripeness from our Haringhata fields."),
    ("Brinjal (Begun)", "vegetables", 0, 35, "kg", 120, 0, "🍆", "Glossy purple brinjal, perfect for begun bhaja and curries."),
    ("Cauliflower (Phulkopi)", "vegetables", 0, 45, "piece", 90, 0, "🥦", "Large, tight-headed winter cauliflower grown in Nadia."),
    ("Green Chillies", "vegetables", 0, 80, "kg", 60, 0, "🌶️", "Spicy green chillies, freshly harvested every morning."),
    ("Pointed Gourd (Potol)", "vegetables", 0, 60, "kg", 75, 0, "🥒", "Tender potol, a Bengali kitchen favourite for dalna and bhaja."),
    ("Spinach (Palong Shak)", "vegetables", 0, 30, "bunch", 100, 1, "🥬", "Leafy, pesticide-free spinach grown with organic compost."),
    ("Jyoti Potatoes", "vegetables", 1, 25, "kg", 500, 0, "🥔", "Famous Hooghly Jyoti potatoes, ideal for aloo posto and biryani."),
    ("Red Onions", "vegetables", 5, 38, "kg", 300, 0, "🧅", "Pungent red onions from Murshidabad, well-cured for long storage."),
    ("Orange Carrots", "vegetables", 1, 50, "kg", 140, 0, "🥕", "Sweet winter carrots, great for salads and gajar halwa."),
    ("Himsagar Mango", "fruits", 3, 120, "kg", 200, 0, "🥭", "GI-tagged Himsagar mangoes from Malda - fibreless and intensely sweet."),
    ("Langra Mango", "fruits", 3, 100, "kg", 150, 0, "🥭", "Classic Langra mangoes with a tangy-sweet flavour."),
    ("Malda Lychee", "fruits", 3, 150, "kg", 80, 0, "🍒", "Fresh, juicy lychees from Malda's orchards."),
    ("Champa Banana", "fruits", 1, 50, "dozen", 120, 0, "🍌", "Small, sweet Champa bananas from Hooghly."),
    ("Darjeeling Oranges", "fruits", 4, 90, "kg", 110, 1, "🍊", "Naturally grown hill oranges from Mirik, sweet and aromatic."),
    ("Pineapple", "fruits", 4, 60, "piece", 70, 0, "🍍", "Juicy pineapples from the Siliguri plains."),
    ("Watermelon", "fruits", 5, 30, "kg", 90, 0, "🍉", "Crisp, sweet summer watermelons."),
    ("Gobindobhog Rice", "rice-grains", 2, 110, "kg", 400, 0, "🍚", "GI-tagged aromatic short-grain rice from Bardhaman - perfect for payesh and khichuri."),
    ("Miniket Rice", "rice-grains", 2, 62, "kg", 800, 0, "🌾", "Everyday fine-grain rice, polished and stone-free."),
    ("Tulaipanji Rice", "rice-grains", 2, 140, "kg", 150, 1, "🍚", "Rare aromatic rice from North Bengal, grown organically."),
    ("Whole Wheat Grain", "rice-grains", 2, 34, "kg", 350, 0, "🌾", "Clean wheat grains for fresh chakki atta."),
    ("Sweet Corn", "rice-grains", 5, 28, "kg", 160, 0, "🌽", "Fresh sweet corn cobs, harvested this week."),
    ("Masoor Dal", "pulses", 5, 105, "kg", 220, 0, "🫘", "Red lentils, cleaned and sorted - the heart of Bengali dal."),
    ("Moong Dal", "pulses", 5, 120, "kg", 180, 0, "🫘", "Golden moong dal for sona moog dal and khichuri."),
    ("Chana Dal", "pulses", 2, 95, "kg", 200, 0, "🫘", "Bengal gram split dal, rich in protein."),
    ("Kalai (Urad) Dal", "pulses", 5, 130, "kg", 90, 1, "🫘", "Organic biulir dal from Murshidabad."),
    ("Darjeeling Organic Green Tea", "organic", 4, 450, "pack (250 g)", 60, 1, "🍃", "First-flush organic green tea from the Mirik hills."),
    ("Organic Ginger", "organic", 4, 160, "kg", 70, 1, "🫚", "Fibrous, aromatic hill ginger grown without chemicals."),
    ("Cold-Pressed Mustard Oil", "organic", 5, 220, "litre", 120, 1, "🫙", "Kachi ghani mustard oil with a sharp, authentic flavour."),
    ("Sundarbans Wild Honey", "organic", 0, 380, "jar (500 g)", 50, 1, "🍯", "Raw forest honey collected by local honey gatherers."),
    ("Nolen Gur (Date Jaggery)", "organic", 0, 300, "kg", 40, 1, "🟤", "Seasonal winter date-palm jaggery - a Bengal delicacy."),
    ("Fresh Cow Milk", "dairy", 1, 60, "litre", 150, 0, "🥛", "Pure, unadulterated milk delivered fresh every morning."),
    ("Fresh Paneer", "dairy", 1, 380, "kg", 40, 0, "🧀", "Soft, homemade paneer made from full-cream milk."),
    ("Desi Cow Ghee", "dairy", 1, 650, "kg", 35, 0, "🧈", "Traditional bilona ghee with a rich aroma."),
    ("Mishti Doi", "dairy", 1, 80, "pot (500 g)", 60, 0, "🍮", "Sweet caramelised Bengali curd set in earthen pots."),
]

def slugify(text):
    return "".join(ch if ch.isalnum() else "-" for ch in text.lower()).strip("-").replace("--", "-")


def make_svg(emoji, light, dark):
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{light}"/><stop offset="1" stop-color="{dark}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.75"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="450" fill="url(#bg)"/>
  <circle cx="520" cy="60" r="150" fill="#ffffff" opacity="0.12"/>
  <circle cx="60" cy="420" r="170" fill="#ffffff" opacity="0.10"/>
  <ellipse cx="300" cy="225" rx="210" ry="180" fill="url(#glow)"/>
  <ellipse cx="300" cy="350" rx="120" ry="16" fill="#1b3d24" opacity="0.13"/>
  <text x="300" y="300" font-size="190" text-anchor="middle"
        font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">{emoji}</text>
</svg>
"""


def init_db(db_path=None):
    db_path = db_path or Config.DATABASE_PATH
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    os.makedirs(SEED_IMAGE_DIR, exist_ok=True)
    os.makedirs(Config.PRODUCT_UPLOAD_FOLDER, exist_ok=True)

    conn = sqlite3.connect(db_path)
    conn.execute("PRAGMA foreign_keys = ON")
    with open(os.path.join(HERE, "schema.sql"), encoding="utf-8") as fh:
        conn.executescript(fh.read())

    rng = random.Random(2026)
    now = datetime.now()
    fmt = "%Y-%m-%d %H:%M:%S"

    # Admin
    conn.execute(
        "INSERT INTO users (name, email, password_hash, role, phone, address, city, pincode, created_at) "
        "VALUES (?, ?, ?, 'admin', ?, ?, ?, ?, ?)",
        ("KrishiConnect Admin", "admin@krishiconnect.in", generate_password_hash("admin123"), "9000000001",
         "KrishiConnect Office, Sector V, Salt Lake", "Kolkata", "700091", (now - timedelta(days=200)).strftime(fmt)),
    )

    # Categories
    cat_ids = {}
    cat_colors = {}
    for name, slug, icon, desc, light, dark in CATEGORIES:
        cur = conn.execute("INSERT INTO categories (name, slug, icon, description) VALUES (?, ?, ?, ?)",
                           (name, slug, icon, desc))
        cat_ids[slug] = cur.lastrowid
        cat_colors[slug] = (light, dark)

    # Farmers
    farmer_ids = []
    for i, (name, email, phone, farm, village, district, acres, ftype, bio) in enumerate(FARMERS):
        password = "farmer123" if i == 0 else "password123"
        joined = (now - timedelta(days=190 - i * 12)).strftime(fmt)
        cur = conn.execute(
            "INSERT INTO users (name, email, password_hash, role, phone, address, city, created_at) "
            "VALUES (?, ?, ?, 'farmer', ?, ?, ?, ?)",
            (name, email, generate_password_hash(password), phone, f"{village}, {district}", district, joined),
        )
        cur = conn.execute(
            "INSERT INTO farmers (user_id, farm_name, village, district, farm_size_acres, farming_type, bio, is_verified) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (cur.lastrowid, farm, village, district, acres, ftype, bio, 1 if i < 5 else 0),
        )
        farmer_ids.append(cur.lastrowid)

    # Customers
    customer_ids = []
    for i, (name, email, phone, address, city, pin) in enumerate(CUSTOMERS):
        password = "customer123" if i == 0 else "password123"
        joined = (now - timedelta(days=185 - i * 15)).strftime(fmt)
        cur = conn.execute(
            "INSERT INTO users (name, email, password_hash, role, phone, address, city, pincode, created_at) "
            "VALUES (?, ?, ?, 'customer', ?, ?, ?, ?, ?)",
            (name, email, generate_password_hash(password), phone, address, city, pin, joined),
        )
        customer_ids.append(cur.lastrowid)

    # Products (+ generated illustration for each)
    products = []
    for i, (name, slug, f_idx, price, unit, qty, organic, emoji, desc) in enumerate(PRODUCTS):
        filename = f"{slugify(name)}.svg"
        light, dark = cat_colors[slug]
        with open(os.path.join(SEED_IMAGE_DIR, filename), "w", encoding="utf-8") as fh:
            fh.write(make_svg(emoji, light, dark))
        created = (now - timedelta(days=170 - i * 4, hours=rng.randint(0, 12))).strftime(fmt)
        harvest = (now - timedelta(days=rng.randint(1, 10))).strftime("%Y-%m-%d")
        cur = conn.execute(
            "INSERT INTO products (farmer_id, category_id, name, description, price, unit, quantity, image, "
            "is_organic, harvest_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (farmer_ids[f_idx], cat_ids[slug], name, desc, price, unit, qty, f"/uploads/seed/{filename}",
             organic, harvest, created, created),
        )
        products.append({"id": cur.lastrowid, "farmer_id": farmer_ids[f_idx], "name": name, "price": price, "unit": unit})

    # Orders spread over the last six months (for charts and history)
    order_count = 0
    for days_ago in sorted(rng.sample(range(15, 170), 24) + [1, 2, 3, 5, 6, 9, 11, 13], reverse=True):
        order_count += 1
        created = now - timedelta(days=days_ago, hours=rng.randint(0, 10), minutes=rng.randint(0, 59))
        # Every third order belongs to the demo customer, so their history is full.
        cust_idx = 0 if order_count % 3 == 0 else rng.randrange(len(customer_ids))
        cust = CUSTOMERS[cust_idx]
        items = rng.sample(products, rng.randint(1, 4))
        # Make sure the demo farmer (Ramesh) receives plenty of orders.
        if order_count % 2 == 0 and not any(p["farmer_id"] == farmer_ids[0] for p in items):
            items[0] = rng.choice([p for p in products if p["farmer_id"] == farmer_ids[0]])
        lines = []
        seen = set()
        for p in items:
            if p["id"] in seen:
                continue
            seen.add(p["id"])
            q = rng.randint(1, 5)
            lines.append((p, q, round(p["price"] * q, 2)))
        subtotal = sum(l[2] for l in lines)
        total = subtotal + (0 if subtotal >= 500 else 40)

        if days_ago > 14:
            status = "Cancelled" if rng.random() < 0.1 else "Delivered"
        elif days_ago > 7:
            status = rng.choice(["Shipped", "Delivered"])
        else:
            status = rng.choice(["Pending", "Pending", "Confirmed"])
        method = rng.choice(["COD", "UPI", "Card", "UPI"])
        if status == "Cancelled":
            pay_status = "Refunded" if method != "COD" else "Pending"
        elif method != "COD" or status == "Delivered":
            pay_status = "Paid"
        else:
            pay_status = "Pending"

        code = f"KC{created:%Y%m%d}{1000 + order_count * 37 % 9000}"
        cur = conn.execute(
            "INSERT INTO orders (order_code, customer_id, total_amount, status, payment_method, payment_status, "
            "shipping_name, shipping_phone, shipping_address, created_at, updated_at) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (code, customer_ids[cust_idx], total, status, method, pay_status, cust[0], cust[2],
             f"{cust[3]}, {cust[4]} - {cust[5]}", created.strftime(fmt), created.strftime(fmt)),
        )
        order_id = cur.lastrowid
        for p, q, sub in lines:
            conn.execute(
                "INSERT INTO order_items (order_id, product_id, farmer_id, product_name, unit, price, quantity, subtotal) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (order_id, p["id"], p["farmer_id"], p["name"], p["unit"], p["price"], q, sub),
            )

    # A couple of items already in the demo customer's cart
    conn.execute("INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, 2)", (customer_ids[0], products[9]["id"]))
    conn.execute("INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, 1)", (customer_ids[0], products[16]["id"]))

    conn.commit()
    conn.close()
    print(f"Database ready at {db_path}")
    print(f"  {len(FARMERS)} farmers, {len(CUSTOMERS)} customers, {len(PRODUCTS)} products, {order_count} orders")


if __name__ == "__main__":
    init_db()
    print("\nDemo logins:")
    print("  Admin    : admin@krishiconnect.in    / admin123")
    print("  Farmer   : farmer@krishiconnect.in   / farmer123")
    print("  Customer : customer@krishiconnect.in / customer123")
