# Digital Coupon Marketplace

A full-stack digital marketplace for selling coupon-based products through two channels: a **direct customer frontend** and a **reseller REST API**.

Built with Node.js, Express, MongoDB, and React — fully Dockerized.

---

## 🏗️ Architecture

```
digital-coupon-marketplace/
├── docker-compose.yml
├── README.md
├── .gitignore
│
├── backend/                        # Node.js + Express API
│   ├── server.js                   # App entry point, DB connection, route registration
│   ├── Dockerfile
│   ├── .env                        # Environment variables (see below)
│   ├── models/
│   │   └── Product.js              # Mongoose schema (Product + Coupon fields)
│   ├── repositories/
│   │   └── productRepository.js    # Database access layer
│   ├── services/
│   │   └── productService.js       # Business logic & pricing rules
│   ├── controllers/
│   │   └── productController.js    # HTTP request/response handlers
│   ├── middleware/
│   │   └── auth.js                 # Reseller Bearer token + Admin JWT middleware
│   ├── routes/
│   │   ├── reseller.js             # /api/v1  — Reseller API (Bearer token protected)
│   │   ├── admin.js                # /api/admin — Admin CRUD (JWT protected)
│   │   ├── customer.js             # /api/customer — Direct customer endpoints
│   │   └── health.js               # /api/health — System diagnostics
│   └── seeders/
│       └── seed.js                 # Auto-seeds sample products on first boot
│
└── frontend/                       # React + Vite client
    ├── Dockerfile
    ├── vite.config.js              # Proxies /api/* to backend container
    └── src/
        ├── App.jsx                 # Root: routing between Landing, Admin, Customer
        ├── api/
        │   ├── adminApi.js         # Admin API calls
        │   └── customerApi.js      # Customer API calls
        ├── hooks/
        │   ├── useAdminProducts.js
        │   └── useCustomerProducts.js
        └── components/
            ├── LandingPage.jsx     # Mode selector (Admin / Customer)
            ├── AdminPasswordPage.jsx
            ├── AdminView.jsx       # Product table with edit/delete
            ├── AdminProductForm.jsx# Create / update form
            ├── CustomerView.jsx    # Product grid with purchase button
            └── PurchaseModal.jsx   # Shows coupon value after purchase
```

---

## ⚡ Quick Start

**Requirement:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

**1. Set up environment variables:**
```bash
cp backend/.env.example backend/.env
```
Edit `backend/.env` and fill in your own values for `RESELLER_API_KEY`, `ADMIN_PASSWORD`, and `JWT_SECRET`. The `MONGO_URI` can be left as-is — it points to the MongoDB Docker container by its internal service name.

**2. Start the stack:**
```bash
docker compose up --build
```

This single command will:
1. Start a MongoDB container on port `27017`
2. Build and start the backend API on port `5000` (auto-seeds 3 sample products on first run)
3. Build and start the React frontend on port `5173`

Once running, open: **[http://localhost:5173](http://localhost:5173)**

---

## 🔑 Environment Variables

The backend reads from `backend/.env`:

| Variable | Description |
|---|---|
| `PORT` | Backend port (default: `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `RESELLER_API_KEY` | Static Bearer token for all `/api/v1` reseller endpoints |
| `ADMIN_PASSWORD` | Password for admin login (issues a JWT on success) |
| `JWT_SECRET` | Secret used to sign/verify admin JWT tokens |
| `JWT_EXPIRES_IN` | Admin token expiry (default: `8h`) |

---

## 📡 API Reference

### Reseller API — `/api/v1` (Bearer token required)

All reseller endpoints require:
```
Authorization: Bearer <RESELLER_API_KEY>
```

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/products` | List all unsold products (no cost/margin/value exposed) |
| `GET` | `/api/v1/products/:id` | Get a single product by ID |
| `POST` | `/api/v1/products/:id/purchase` | Purchase a product |

**Purchase request body:**
```json
{ "reseller_price": 120.00 }
```
- `reseller_price` must be ≥ `minimum_sell_price` or the request is rejected with `400 RESELLER_PRICE_TOO_LOW`

**Purchase success response:**
```json
{
  "product_id": "uuid",
  "final_price": 120.00,
  "value_type": "STRING",
  "value": "ABCD-1234"
}
```

**Error format (all endpoints):**
```json
{ "error_code": "ERROR_NAME", "message": "Human readable message" }
```

| Error code | HTTP |
|---|---|
| `PRODUCT_NOT_FOUND` | 404 |
| `PRODUCT_ALREADY_SOLD` | 409 |
| `RESELLER_PRICE_TOO_LOW` | 400 |
| `UNAUTHORIZED` | 401 |

---

### Admin API — `/api/admin` (JWT required)

**Login (no auth required):**
```
POST /api/admin/login
Body: { "password": "<ADMIN_PASSWORD>" }
Response: { "token": "<jwt>" }
```

All other admin endpoints require:
```
Authorization: Bearer <jwt>
```

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/products` | List all products (full data including cost, margin, value) |
| `POST` | `/api/admin/products` | Create a new coupon product |
| `PUT` | `/api/admin/products/:id` | Update a product |
| `DELETE` | `/api/admin/products/:id` | Delete a product |

**Create/Update body fields:**
```json
{
  "name": "Amazon Gift Card $100",
  "description": "Redeemable on Amazon",
  "image_url": "https://...",
  "cost_price": 80,
  "margin_percentage": 25,
  "value_type": "STRING",
  "value": "ABCD-1234-XXXX"
}
```
> `minimum_sell_price` is always computed server-side: `cost_price × (1 + margin_percentage / 100)`. It is never accepted from client input.

---

### Customer API — `/api/customer` (no auth)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/customer/products` | List all unsold products |
| `POST` | `/api/customer/products/:id/purchase` | Purchase at `minimum_sell_price` |

---

### Health — `/api/health`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Returns backend + MongoDB connection status |

---

## 💡 Business Rules

- **Pricing:** `minimum_sell_price = cost_price × (1 + margin_percentage / 100)` — always computed server-side
- **Customers** always pay `minimum_sell_price` — price cannot be overridden
- **Resellers** must provide a `reseller_price ≥ minimum_sell_price`
- **Coupon value** (code/QR/barcode) is only returned after a successful purchase
- **Atomic purchases:** race conditions are handled via `findOneAndUpdate({ is_sold: false })` — a coupon cannot be sold twice

---

## 🖥️ Frontend

Navigate to [http://localhost:5173](http://localhost:5173) and choose a mode:

- **Admin Mode** — log in with `ADMIN_PASSWORD` to create, view, edit, and delete coupon products
- **Customer Mode** — browse available coupons and purchase them; the coupon value is revealed in a modal after purchase
