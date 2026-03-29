-- ═══════════════════════════════════════════
-- POS SYSTEM — MySQL Schema & Seed Data
-- Run this file once to set up the database
-- ═══════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS pos_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pos_db;

-- ── Users ──────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  user_id    INT AUTO_INCREMENT PRIMARY KEY,
  username   VARCHAR(50) UNIQUE NOT NULL,
  password   VARCHAR(255) NOT NULL,
  role       ENUM('Admin','Manager','Cashier') NOT NULL DEFAULT 'Cashier',
  full_name  VARCHAR(100),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── Products ───────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  product_id   INT AUTO_INCREMENT PRIMARY KEY,
  product_name VARCHAR(150) NOT NULL,
  category     VARCHAR(80),
  price        DECIMAL(10,2) NOT NULL,
  quantity     INT NOT NULL DEFAULT 0,
  barcode      VARCHAR(80) UNIQUE,
  supplier     VARCHAR(100),
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── Customers ──────────────────────────────
CREATE TABLE IF NOT EXISTS customers (
  customer_id INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  phone       VARCHAR(20),
  email       VARCHAR(100),
  address     VARCHAR(200),
  loyalty_pts INT DEFAULT 0,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── Sales ──────────────────────────────────
CREATE TABLE IF NOT EXISTS sales (
  sale_id        INT AUTO_INCREMENT PRIMARY KEY,
  sale_date      DATETIME DEFAULT CURRENT_TIMESTAMP,
  user_id        INT,
  customer_id    INT,
  total_amount   DECIMAL(10,2) NOT NULL,
  discount       DECIMAL(10,2) DEFAULT 0,
  tax            DECIMAL(10,2) DEFAULT 0,
  payment_method VARCHAR(50),
  amount_paid    DECIMAL(10,2),
  change_given   DECIMAL(10,2),
  FOREIGN KEY (user_id)     REFERENCES users(user_id)     ON DELETE SET NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE SET NULL
);

-- ── Sales Items ────────────────────────────
CREATE TABLE IF NOT EXISTS sales_items (
  sale_item_id INT AUTO_INCREMENT PRIMARY KEY,
  sale_id      INT NOT NULL,
  product_id   INT,
  quantity     INT NOT NULL,
  unit_price   DECIMAL(10,2) NOT NULL,
  subtotal     DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (sale_id)    REFERENCES sales(sale_id)       ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE SET NULL
);

-- ── Inventory Log ──────────────────────────
CREATE TABLE IF NOT EXISTS inventory_log (
  log_id     INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT,
  change_qty INT NOT NULL,
  reason     VARCHAR(200),
  logged_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE SET NULL
);

-- ═══════════════════════════════════════════
-- SEED DATA
-- ═══════════════════════════════════════════

-- Default admin user (password: admin123)
INSERT IGNORE INTO users (username, password, role, full_name) VALUES
('admin',    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin',   'System Admin'),
('manager1', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Manager', 'Kwame Asante'),
('cashier1', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Cashier', 'Ama Boateng');

-- Sample products
INSERT IGNORE INTO products (product_name, category, price, quantity, barcode, supplier) VALUES
('Mineral Water 500ml', 'Beverages',  2.50, 100, 'BWR001', 'AquaSupply'),
('Coca-Cola 330ml',     'Beverages',  3.00,  80, 'BWR002', 'CocaCola GH'),
('White Bread',         'Bakery',     5.00,  50, 'BKR001', 'Golden Bread'),
('Indomie Noodles',     'Food',       3.50, 120, 'FD001',  'Dufil Foods'),
('Sunlight Soap 150g',  'Household',  4.00,  60, 'HH001',  'Unilever'),
('Cowbell Milk 400g',   'Dairy',     18.50,  40, 'DRY001', 'Promasidor'),
('Biro Pen (Blue)',      'Stationery', 1.00, 200, 'STN001', 'Bic'),
('A4 Exercise Book',    'Stationery', 6.00,  75, 'STN002', 'Local Print'),
('Cooking Oil 1L',      'Food',      22.00,   8, 'FD002',  'Frytol'),
('Matches Box',         'Household',  1.50,   4, 'HH002',  'Match GH');

-- Sample customers
INSERT IGNORE INTO customers (name, phone, email, address, loyalty_pts) VALUES
('Ama Owusu',    '0244123456', 'ama@email.com',   'Accra',    50),
('Kofi Mensah',  '0277654321', 'kofi@email.com',  'Kumasi',  120),
('Abena Asante', '0200987654', 'abena@email.com', 'Takoradi', 20);
