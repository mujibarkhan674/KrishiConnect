# KRISHICONNECT – Online Farmer Marketplace

> **"Connecting Farmers, Empowering Rural India."**
> BCA Final Year Project (ESD) · Domain: **Agriculture and Rural Development**

KrishiConnect is a full-stack web marketplace where farmers sell agricultural products directly to customers, without middlemen. It has three roles: **Farmer**, **Customer** and **Admin**, each with its own dashboard.

---

## 1. Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, React Router, Bootstrap 5, custom CSS, Lucide icons, Chart.js |
| Backend | Python 3 + Flask REST API, Flask-CORS |
| Database | SQLite (file: `backend/database/krishiconnect.db`) |
| Security | Werkzeug password hashing, signed login tokens, role-based route protection |

No paid services or API keys are needed. Everything runs offline on your Mac.

## 2. Folder structure

```
KRISHICONNECT/
├── backend/
│   ├── app.py                 # Flask entry point (port 5001)
│   ├── config.py              # settings (DB path, upload folder, port)
│   ├── requirements.txt
│   ├── database/
│   │   ├── schema.sql         # complete SQL schema (7 tables, PK/FK)
│   │   ├── init_db.py         # creates DB + West Bengal demo data
│   │   └── db.py              # sqlite helper
│   ├── routes/                # REST API blueprints
│   │   ├── auth.py            # register, login, profile, change password
│   │   ├── products.py        # categories, product list/search/filter, CRUD
│   │   ├── cart.py            # cart add/update/remove
│   │   ├── orders.py          # checkout, order history, cancel
│   │   ├── farmer.py          # farmer products, incoming orders, stats
│   │   └── admin.py           # admin stats, manage users/products/orders
│   ├── utils/                 # auth decorator + helpers
│   └── uploads/               # product images (seed/ = demo, products/ = uploaded)
├── frontend/
│   ├── package.json
│   ├── vite.config.js         # proxies /api and /uploads to Flask
│   ├── public/                # logo, hero illustration
│   └── src/
│       ├── main.jsx, App.jsx, index.css
│       ├── api/client.js      # fetch wrapper
│       ├── context/           # AuthContext, CartContext
│       ├── components/        # Navbar, Footer, ProductCard, Charts, ...
│       └── pages/             # Home, Shop, ProductDetail, Cart, Checkout,
│                              # Login, Register, customer/, farmer/, admin/
├── presentation/
│   ├── KRISHICONNECT_Presentation.pptx   # 18-slide ESD presentation
│   └── screenshots/                      # website screenshots
├── start.sh                   # one-command start (macOS)
└── README.md
```

## 3. Demo login credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@krishiconnect.in` | `admin123` |
| Farmer (Ramesh Mondal, Nadia) | `farmer@krishiconnect.in` | `farmer123` |
| Customer (Priya Sharma, Kolkata) | `customer@krishiconnect.in` | `customer123` |

Other demo farmers and customers use the password `password123`. The login page also has one-click demo buttons.

## 4. Installation on macOS (first time only)

**Requirements:** Python 3.10+ and Node.js 18+. Check them in Terminal:

```bash
python3 --version
node --version
```

If either is missing, install it from python.org or nodejs.org, or with Homebrew (`brew install python node`).

**Step 1 – Open the project in VS Code**

Open VS Code, choose **File → Open Folder…**, then select `KRISHICONNECT` on your Desktop. Open a terminal with **Terminal → New Terminal**.

**Step 2 – Backend setup**

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python database/init_db.py        # creates the database with demo data
```

**Step 3 – Frontend setup** (in a second terminal: click **+** in the terminal panel)

```bash
cd frontend
npm install
```

## 5. Running the project

### Option A – Development mode (two terminals)

Terminal 1 (backend):
```bash
cd backend
source venv/bin/activate
python app.py
```

Terminal 2 (frontend):
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

### Option B – Demo mode (one server; best for the presentation)

```bash
./start.sh
```

This builds the React app and starts Flask, which serves both the website and the API. Open **http://localhost:5001**.

### Reset the demo data

```bash
cd backend && source venv/bin/activate && python database/init_db.py
```

## 6. Main REST API endpoints

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | public | Farmer/customer registration |
| POST | `/api/auth/login` | public | Login, returns token |
| GET/PUT | `/api/auth/me`, `/api/auth/profile` | any | Current user / update profile |
| GET | `/api/categories` | public | Categories with product counts |
| GET | `/api/products?search=&category=&sort=` | public | Search, filter, sort products |
| GET | `/api/products/<id>` | public | Product details + related products |
| POST/PUT/DELETE | `/api/products[/<id>]` | farmer/admin | Create (with image), edit, delete |
| GET/POST/PUT/DELETE | `/api/cart[/<product_id>]` | customer | Cart operations |
| POST/GET | `/api/orders` | customer | Place order / order history |
| PUT | `/api/orders/<id>/cancel` | customer | Cancel a pending order |
| GET | `/api/farmer/products`, `/orders`, `/stats` | farmer | Farmer dashboard data |
| PUT | `/api/farmer/orders/<id>/status` | farmer | Confirm / ship / deliver / cancel |
| GET | `/api/admin/stats`, `/users`, `/products`, `/orders` | admin | Admin dashboard data |
| PUT/DELETE | `/api/admin/users/<id>[/toggle]`, `/farmers/<id>/verify`, `/orders/<id>/status` | admin | Management |

## 7. Database tables

`users`, `farmers`, `categories`, `products`, `cart`, `orders`, `order_items`. See `backend/database/schema.sql` for every primary key, foreign key and constraint.

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot reach the server` message in the browser | The backend isn't running. Start it with `python app.py` in `backend/` (venv activated). |
| `Address already in use` on port 5001 | Another copy is running. Stop it with `lsof -ti :5001 \| xargs kill`. |
| Port 5000 problems | macOS AirPlay uses port 5000, which is why this project uses **5001**. |
| `ModuleNotFoundError: No module named 'flask'` | Activate the venv first: `source venv/bin/activate`, then `pip install -r requirements.txt`. |
| `npm: command not found` | Install Node.js from nodejs.org, then restart VS Code. |
| `zsh: permission denied: ./start.sh` | Run `chmod +x start.sh` once. |
| Login fails for demo users | Reset the database: `python database/init_db.py`. |
| Images not showing | Make sure you open the site through `localhost:5173` (dev) or `localhost:5001` (demo), not by opening `index.html` directly. |
| Want to start completely fresh | Delete `backend/database/krishiconnect.db`. It's recreated with demo data on the next `python app.py`. |

## 9. Final testing checklist

- [ ] Home page loads with hero, categories, featured and latest products, testimonials and footer
- [ ] Register a new **customer** with validation errors shown for bad email, phone or password
- [ ] Register a new **farmer** with farm details
- [ ] Login and logout work for admin, farmer and customer; each goes to its own dashboard
- [ ] A customer can't open `/farmer` or `/admin` (redirected); the API returns 403
- [ ] Shop: search ("mango"), category filter, organic / in-stock toggles, price slider and sorting
- [ ] Product detail page shows farmer info, stock and related products
- [ ] Cart: add, increase / decrease quantity, remove; stock limits respected
- [ ] Checkout with COD, UPI (simulated) and Card (simulated) creates an order with a unique ID like `KC202612211234`
- [ ] Customer order history shows the order; a pending order can be cancelled (stock restored)
- [ ] Farmer: add product with image upload, edit price/quantity, delete product
- [ ] Farmer: incoming order → Mark Confirmed → Shipped → Delivered
- [ ] Farmer dashboard charts show monthly sales, order status and top products
- [ ] Admin: totals for farmers, customers, products, orders and sales
- [ ] Admin: verify a farmer, deactivate a user (they can no longer log in), hide or delete a product
- [ ] Admin: change an order's status; sales charts update
- [ ] The site works on a phone-sized screen (responsive)

## 10. ESD presentation notes

As per the ESD rules, the presentation (`presentation/KRISHICONNECT_Presentation.pptx`) includes **Problem Definition, System Description, System Design (architecture, DFD Level 0/1, ER diagram, database design), Feasibility Study and SWOT Analysis**. No documentation is required.

- Fill in the student names and guide name on slide 1.
- Confirm with your mentor that this topic fits your group's ESD domain.
- Bring your laptop. Run `./start.sh` before the presentation and keep `http://localhost:5001` open for the live demo.
