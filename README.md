# 🛒 POS System — Node.js + Express + MySQL

A full-stack Point of Sale system with a REST API backend and a browser-based frontend.

---

## Project Structure

```
pos-fullstack/
├── backend/
│   ├── config/
│   │   ├── db.js          # MySQL connection pool
│   │   └── schema.sql     # Database schema + seed data
│   ├── middleware/
│   │   └── auth.js        # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js        # POST /api/auth/login
│   │   ├── products.js    # CRUD /api/products
│   │   ├── sales.js       # /api/sales (transactional)
│   │   ├── customers.js   # CRUD /api/customers
│   │   ├── inventory.js   # /api/inventory/adjust + log
│   │   ├── reports.js     # /api/reports/*
│   │   └── users.js       # CRUD /api/users
│   ├── server.js          # Express app entry point
│   ├── package.json
│   └── .env.example       # Copy to .env and fill in values
└── frontend/
    └── index.html         # Single-page frontend (served by Express)
```

---

## Prerequisites

- **Node.js** v16+ — https://nodejs.org
- **MySQL** 8.0+ — https://dev.mysql.com/downloads/

---

## Setup Instructions

### 1. Set up MySQL Database

Open your MySQL client and run the schema file:

```bash
mysql -u root -p < backend/config/schema.sql
```

This creates the `pos_db` database, all tables, and seeds:
- 3 default users (admin, manager1, cashier1) — all with password `admin123`
- 10 sample products
- 3 sample customers

### 2. Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your MySQL credentials:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=pos_db
JWT_SECRET=change_this_to_a_long_random_string
```

### 3. Install Dependencies

```bash
cd backend
npm install
```

### 4. Start the Server

```bash
# Production
npm start

# Development (auto-restarts on file changes)
npm run dev
```

The server will start at: **http://localhost:5000**

### 5. Open the App

Open your browser and go to: **http://localhost:5000**

**Login credentials:**
| Username  | Password  | Role    |
|-----------|-----------|---------|
| admin     | admin123  | Admin   |
| manager1  | admin123  | Manager |
| cashier1  | admin123  | Cashier |

---

## API Endpoints

### Auth
| Method | Endpoint           | Description     |
|--------|--------------------|-----------------|
| POST   | /api/auth/login    | Login, get JWT  |

### Products
| Method | Endpoint           | Role Required       |
|--------|--------------------|---------------------|
| GET    | /api/products      | Any                 |
| GET    | /api/products/:id  | Any                 |
| POST   | /api/products      | Admin / Manager     |
| PUT    | /api/products/:id  | Admin / Manager     |
| DELETE | /api/products/:id  | Admin only          |

### Sales
| Method | Endpoint       | Description                  |
|--------|----------------|------------------------------|
| GET    | /api/sales     | List recent sales            |
| GET    | /api/sales/:id | Single sale with items       |
| POST   | /api/sales     | Create sale (transactional)  |

### Customers
| Method | Endpoint                    | Description          |
|--------|-----------------------------|----------------------|
| GET    | /api/customers              | List / search        |
| POST   | /api/customers              | Add customer         |
| PUT    | /api/customers/:id          | Edit customer        |
| GET    | /api/customers/:id/history  | Purchase history     |

### Inventory
| Method | Endpoint               | Description         |
|--------|------------------------|---------------------|
| GET    | /api/inventory/log     | Adjustment log      |
| POST   | /api/inventory/adjust  | Adjust stock qty    |

### Reports
| Method | Endpoint                  | Description         |
|--------|---------------------------|---------------------|
| GET    | /api/reports/summary      | KPI summary         |
| GET    | /api/reports/top-products | Top selling items   |
| GET    | /api/reports/cashier      | Per-cashier stats   |
| GET    | /api/reports/low-stock    | Low stock alert     |

### Users
| Method | Endpoint        | Role Required    |
|--------|-----------------|------------------|
| GET    | /api/users      | Admin / Manager  |
| POST   | /api/users      | Admin / Manager  |
| PUT    | /api/users/:id  | Admin / Manager  |
| DELETE | /api/users/:id  | Admin only       |

---

## Features

- ✅ JWT Authentication with role-based access (Admin / Manager / Cashier)
- ✅ Product Management (CRUD)
- ✅ Sales Processing with MySQL transactions (atomic stock deduction)
- ✅ Inventory Management with adjustment log
- ✅ Customer Management with purchase history & loyalty points
- ✅ Reporting: KPIs, top products, cashier performance, low stock
- ✅ Receipt generation in browser
- ✅ Password hashing with bcrypt
- ✅ Single-page frontend served by Express (no separate frontend server needed)
