const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');

let db;

function getDbPath() {
  const userDataPath = app.getPath('userData');
  return path.join(userDataPath, 'store.db');
}

function initDatabase() {
  db = new Database(getDbPath());
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = OFF');
  createTables();
  try {
    seedAdminUser();
  } catch(e) {
    console.error('Seed error:', e.message);
  }
  db.pragma('foreign_keys = ON');
  return db;
}

function seedAdminUser() {
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
  if (existing) return;

  const seedAll = db.transaction(() => {
    db.prepare("INSERT INTO users (name, role, username, password) VALUES (?, ?, ?, ?)").run('Admin', 'owner', 'admin', 'admin');
    db.prepare("INSERT INTO users (name, role, username, password) VALUES (?, ?, ?, ?)").run('Ahmed Khan', 'salesman', 'ahmed', 'ahmed');
    db.prepare("INSERT INTO users (name, role, username, password) VALUES (?, ?, ?, ?)").run('Ali Raza', 'delivery', 'ali', 'ali');
    db.prepare("INSERT INTO users (name, role, username, password) VALUES (?, ?, ?, ?)").run('Fatima Noor', 'accountant', 'fatima', 'fatima');

    const insertSupplier = db.prepare("INSERT INTO suppliers (name, contact, phone, address) VALUES (?, ?, ?, ?)");
    insertSupplier.run('Samsung Pakistan', 'Ali Malik', '0321-1234567', 'Lahore');
    insertSupplier.run('LG Electronics', 'Usman Ghani', '0333-9876543', 'Karachi');
    insertSupplier.run('Orient Electronics', 'Bilal Ahmed', '0300-5551234', 'Faisalabad');
    insertSupplier.run('Dawlance Pvt Ltd', 'Hassan Javed', '0311-7778899', 'Karachi');
    insertSupplier.run('Gree Pakistan', 'Zubair Tariq', '0345-3332211', 'Lahore');
    insertSupplier.run('Haier Pakistan', 'Naveed Akhtar', '0322-4445566', 'Islamabad');

    const insertCustomer = db.prepare("INSERT INTO customers (name, cnic, phone, address, city, notes) VALUES (?, ?, ?, ?, ?, ?)");
    insertCustomer.run('Muhammad Rizwan', '42101-1234567-1', '0300-1112233', 'House 12, Street 5, Gulberg III, Lahore', 'Lahore', 'VIP customer');
    insertCustomer.run('Ayesha Siddiqui', '42201-9876543-2', '0333-2223344', 'Flat 4B, Clifton, Karachi', 'Karachi', '');
    insertCustomer.run('Usman Virk', '35202-5554433-3', '0311-3334455', 'Block C, DHA Phase 5, Lahore', 'Lahore', 'Frequent buyer');
    insertCustomer.run('Sana Malik', '42101-6667788-4', '0345-4445566', 'House 7, Sector H-13, Islamabad', 'Islamabad', '');
    insertCustomer.run('Bilal Sharif', '35101-1112299-5', '0321-5556677', '23-A, Main Boulevard, Gulshan-e-Iqbal, Karachi', 'Karachi', 'Qist customer');
    insertCustomer.run('Hira Fatima', '42201-3334411-6', '0300-6667788', '15, Model Town, Lahore', 'Lahore', '');
    insertCustomer.run('Kamran Shah', '37401-7778822-7', '0333-7778899', '8, Cantt Area, Peshawar', 'Peshawar', 'Corporate buyer');
    insertCustomer.run('Nadia Parveen', '42101-5556633-8', '0311-8889900', 'House 32, Satellite Town, Rawalpindi', 'Rawalpindi', '');
    insertCustomer.run('Tariq Mehmood', '35202-9990044-9', '0345-9990011', '45, Johar Town, Lahore', 'Lahore', 'Bulk orders');
    insertCustomer.run('Saima Bibi', '42201-2223355-10', '0321-0001122', '12, North Nazimabad, Karachi', 'Karachi', '');
    insertCustomer.run('Imran Abbasi', '37101-4445566-11', '0300-1112200', '7, Satellite Town, Quetta', 'Quetta', '');
    insertCustomer.run('Zainab Hussain', '42101-8889977-12', '0333-2223300', '19, Wapda Town, Lahore', 'Lahore', 'Regular');

    const today = new Date();
    const insertProduct = db.prepare("INSERT INTO products (brand, category, model, color, serial_number, purchase_price, sale_price, warranty_months, supplier_id, status, warranty_start_date, warranty_end_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'in_stock', ?, ?)");

    const productData = [
      ['Samsung', 'Refrigerator', 'RT35K5450S8', 'Silver', 'SAM-RF-001', 85000, 115000, 24, 1],
      ['Samsung', 'Refrigerator', 'RB27N4010S9', 'Black', 'SAM-RF-002', 95000, 128000, 24, 1],
      ['Samsung', 'Washing Machine', 'WW70J3283GW', 'White', 'SAM-WM-001', 42000, 58000, 12, 1],
      ['Samsung', 'Air Conditioner', 'AR18TVHYDWKNE', 'White', 'SAM-AC-001', 55000, 75000, 36, 1],
      ['Samsung', 'LED TV', 'UA55AU7700', 'Black', 'SAM-TV-001', 68000, 92000, 24, 1],
      ['LG', 'Refrigerator', 'GN-B252HLHL', 'Silver', 'LG-RF-001', 78000, 105000, 24, 2],
      ['LG', 'Washing Machine', 'F4VR709WTA', 'White', 'LG-WM-001', 65000, 88000, 12, 2],
      ['LG', 'Air Conditioner', 'MS-Q18YNZA', 'White', 'LG-AC-001', 58000, 78000, 36, 2],
      ['LG', 'LED TV', '55UP7750PTZ', 'Black', 'LG-TV-001', 72000, 98000, 24, 2],
      ['LG', 'Microwave', 'MS-2042DB', 'Black', 'LG-MW-001', 12000, 17500, 12, 2],
      ['Orient', 'Refrigerator', 'PRC-7550', 'Silver', 'OR-RF-001', 48000, 65000, 18, 3],
      ['Orient', 'Washing Machine', 'SS-8052E', 'White', 'OR-WM-001', 32000, 45000, 12, 3],
      ['Orient', 'LED TV', 'OR-A3250S', 'Black', 'OR-TV-001', 28000, 38000, 12, 3],
      ['Orient', 'Water Dispenser', 'OD-1208', 'White', 'OR-WD-001', 8500, 12500, 12, 3],
      ['Dawlance', 'Refrigerator', '9965 WB', 'Silver', 'DW-RF-001', 52000, 72000, 18, 4],
      ['Dawlance', 'Washing Machine', 'DW-8120', 'White', 'DW-WM-001', 38000, 52000, 12, 4],
      ['Dawlance', 'Microwave', 'DW-8365', 'Silver', 'DW-MW-001', 15000, 21000, 12, 4],
      ['Gree', 'Air Conditioner', 'GS-18XPUV32', 'White', 'GR-AC-001', 48000, 65000, 36, 5],
      ['Gree', 'Air Conditioner', 'GS-24XPUV32', 'White', 'GR-AC-002', 62000, 82000, 36, 5],
      ['Gree', 'Heater', 'GH-2001', 'Black', 'GR-HT-001', 4500, 6500, 12, 5],
      ['Haier', 'Refrigerator', 'HRF-618', 'Silver', 'HR-RF-001', 55000, 75000, 24, 6],
      ['Haier', 'Washing Machine', 'HWM-90-178', 'White', 'HR-WM-001', 35000, 48000, 12, 6],
      ['Haier', 'LED TV', 'LE32B9200', 'Black', 'HR-TV-001', 25000, 35000, 12, 6],
      ['Samsung', 'Fan', 'SZ230R', 'White', 'SAM-FA-001', 3500, 5200, 12, 1],
      ['Orient', 'Fan', 'EF-16062', 'White', 'OR-FA-001', 2800, 4200, 12, 3],
      ['Orient', 'Iron', 'OI-1306', 'Blue', 'OR-IR-001', 1500, 2200, 6, 3],
      ['LG', 'Fan', 'CF502NS', 'White', 'LG-FA-001', 4200, 6000, 12, 2],
      ['Haier', 'Iron', 'HI-501', 'Silver', 'HR-IR-001', 1800, 2600, 6, 6],
    ];

    productData.forEach(p => {
      const start = new Date(today);
      start.setDate(start.getDate() - Math.floor(Math.random() * 30));
      const end = new Date(start);
      end.setMonth(end.getMonth() + p[7]);
      insertProduct.run(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8],
        start.toISOString().split('T')[0], end.toISOString().split('T')[0]);
    });

    const insertSale = db.prepare("INSERT INTO sales (customer_id, product_id, sale_type, sale_price, discount, tax, total_amount, payment_received, salesman_id, invoice_number, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)");
    const markSold = db.prepare("UPDATE products SET status = 'sold' WHERE id = ?");

    const salesData = [
      { cust: 1, prod: 1, type: 'cash', price: 115000, disc: 5000, tax: 0, total: 115000, paid: 115000, days: 30 },
      { cust: 2, prod: 6, type: 'cash', price: 105000, disc: 0, tax: 0, total: 105000, paid: 105000, days: 27 },
      { cust: 3, prod: 7, type: 'qist', price: 88000, disc: 0, tax: 0, total: 88000, paid: 20000, days: 24 },
      { cust: 4, prod: 11, type: 'cash', price: 65000, disc: 2000, tax: 0, total: 65000, paid: 65000, days: 21 },
      { cust: 5, prod: 15, type: 'qist', price: 72000, disc: 0, tax: 0, total: 72000, paid: 15000, days: 18 },
    ];

    const saleIds = [];
    salesData.forEach((s, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - s.days);
      const inv = 'INV-25' + String(i + 1).padStart(4, '0');
      const result = insertSale.run(s.cust, s.prod, s.type, s.price, s.disc, s.tax, s.total, s.paid, inv, d.toISOString());
      saleIds.push(result.lastInsertRowid);
      markSold.run(s.prod);
    });

    const insertPlan = db.prepare("INSERT INTO qist_plans (sale_id, customer_id, product_id, total_price, down_payment, num_installments, installment_amount, interest_rate, total_qist_amount, duration_months, start_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')");
    const insertPayment = db.prepare("INSERT INTO qist_payments (qist_plan_id, installment_number, amount, due_date, status, amount_paid, paid_date, payment_mode) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");

    const qist1Down = 20000;
    const qist1Monthly = (88000 - qist1Down + (88000 - qist1Down) * 0.05) / 6;
    const plan1 = insertPlan.run(saleIds[1], 3, 7, 88000, qist1Down, 6, qist1Monthly, 5, qist1Monthly * 6, 6, '2025-01-15');
    for (let i = 0; i < 6; i++) {
      const dd = new Date('2025-01-15');
      dd.setMonth(dd.getMonth() + i);
      const paid = i < 2;
      insertPayment.run(plan1.lastInsertRowid, i + 1, qist1Monthly, dd.toISOString().split('T')[0], paid ? 'paid' : 'pending', paid ? qist1Monthly : 0, paid ? dd.toISOString().split('T')[0] : null, paid ? 'cash' : null);
    }

    const qist2Down = 15000;
    const qist2Monthly = (72000 - qist2Down + (72000 - qist2Down) * 0.08) / 12;
    const plan2 = insertPlan.run(saleIds[2], 5, 15, 72000, qist2Down, 12, qist2Monthly, 8, qist2Monthly * 12, 12, '2025-01-10');
    for (let i = 0; i < 12; i++) {
      const dd = new Date('2025-01-10');
      dd.setMonth(dd.getMonth() + i);
      const paid = i < 2;
      insertPayment.run(plan2.lastInsertRowid, i + 1, qist2Monthly, dd.toISOString().split('T')[0], paid ? 'paid' : 'pending', paid ? qist2Monthly : 0, paid ? dd.toISOString().split('T')[0] : null, paid ? 'cash' : null);
    }
  });

  seedAll();
}

function createTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('owner', 'salesman', 'delivery', 'accountant')),
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      contact TEXT,
      phone TEXT,
      address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      brand TEXT NOT NULL,
      category TEXT NOT NULL,
      model TEXT NOT NULL,
      color TEXT,
      serial_number TEXT UNIQUE NOT NULL,
      purchase_price REAL NOT NULL,
      sale_price REAL NOT NULL,
      warranty_months INTEGER DEFAULT 12,
      warranty_start_date TEXT,
      warranty_end_date TEXT,
      supplier_id INTEGER,
      status TEXT DEFAULT 'in_stock' CHECK(status IN ('in_stock', 'sold', 'exchanged', 'returned')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      cnic TEXT,
      phone TEXT NOT NULL,
      address TEXT,
      city TEXT,
      notes TEXT,
      credit_balance REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER,
      product_id INTEGER NOT NULL,
      sale_type TEXT NOT NULL CHECK(sale_type IN ('cash', 'qist', 'exchange')),
      sale_price REAL NOT NULL,
      discount REAL DEFAULT 0,
      tax REAL DEFAULT 0,
      total_amount REAL NOT NULL,
      payment_received REAL DEFAULT 0,
      exchange_product_id INTEGER,
      exchange_value REAL DEFAULT 0,
      salesman_id INTEGER,
      invoice_number TEXT UNIQUE NOT NULL,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS qist_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER NOT NULL,
      customer_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      total_price REAL NOT NULL,
      down_payment REAL DEFAULT 0,
      num_installments INTEGER NOT NULL,
      installment_amount REAL NOT NULL,
      interest_rate REAL DEFAULT 0,
      total_qist_amount REAL NOT NULL,
      duration_months INTEGER NOT NULL,
      start_date TEXT NOT NULL,
      status TEXT DEFAULT 'active' CHECK(status IN ('active', 'completed', 'defaulted', 'cancelled')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS qist_payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      qist_plan_id INTEGER NOT NULL,
      installment_number INTEGER NOT NULL,
      amount REAL NOT NULL,
      due_date TEXT NOT NULL,
      paid_date TEXT,
      amount_paid REAL DEFAULT 0,
      penalty REAL DEFAULT 0,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'paid', 'overdue', 'partial')),
      payment_mode TEXT,
      received_by INTEGER,
      receipt_number TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS deliveries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER NOT NULL,
      customer_id INTEGER NOT NULL,
      delivery_date TEXT NOT NULL,
      time_slot TEXT,
      address TEXT NOT NULL,
      contact_number TEXT NOT NULL,
      special_instructions TEXT,
      assigned_to INTEGER,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'dispatched', 'in_transit', 'delivered', 'failed')),
      dispatched_at DATETIME,
      delivered_at DATETIME,
      delivery_confirmed_by TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS warranty_claims (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      customer_id INTEGER,
      claim_date TEXT NOT NULL,
      issue_description TEXT NOT NULL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected', 'repaired')),
      resolution TEXT,
      resolved_date TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS exchange_products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER,
      product_name TEXT NOT NULL,
      brand TEXT,
      model TEXT,
      condition TEXT,
      exchange_value REAL NOT NULL,
      customer_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      setting_key TEXT UNIQUE NOT NULL,
      setting_value TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_products_serial ON products(serial_number);
    CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand);
    CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
    CREATE INDEX IF NOT EXISTS idx_sales_customer ON sales(customer_id);
    CREATE INDEX IF NOT EXISTS idx_qist_payments_due ON qist_payments(due_date);
    CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(status);
    INSERT OR IGNORE INTO settings (setting_key, setting_value) VALUES
      ('shop_name', 'Electronics & Home Appliance Store'),
      ('shop_address', ''),
      ('shop_phone', ''),
      ('tax_rate', '0'),
      ('late_penalty_percent', '2'),
      ('currency', 'PKR');
  `);
}

function getDb() {
  if (!db) initDatabase();
  return db;
}

module.exports = { initDatabase, getDb };
