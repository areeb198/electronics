const { getDb } = require('./schema');

function generateInvoiceNumber() {
  const d = new Date();
  const prefix = 'INV';
  const timestamp = d.getFullYear().toString().slice(-2) +
    String(d.getMonth() + 1).padStart(2, '0') +
    String(d.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${prefix}-${timestamp}-${random}`;
}

function generateReceiptNumber() {
  const d = new Date();
  const timestamp = d.getFullYear().toString().slice(-2) +
    String(d.getMonth() + 1).padStart(2, '0') +
    String(d.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `REC-${timestamp}-${random}`;
}

// ============ PRODUCTS ============
function addProduct(data) {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO products (brand, category, model, color, serial_number, purchase_price, sale_price, warranty_months, warranty_start_date, warranty_end_date, supplier_id, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'in_stock')
  `);
  const result = stmt.run(
    data.brand, data.category, data.model, data.color,
    data.serial_number, data.purchase_price, data.sale_price,
    data.warranty_months, data.warranty_start_date, data.warranty_end_date,
    data.supplier_id || null
  );
  return { id: result.lastInsertRowid };
}

function getProducts(filters = {}) {
  const db = getDb();
  let query = 'SELECT p.*, s.name as supplier_name FROM products p LEFT JOIN suppliers s ON p.supplier_id = s.id WHERE 1=1';
  const params = [];

  if (filters.brand) { query += ' AND p.brand = ?'; params.push(filters.brand); }
  if (filters.category) { query += ' AND p.category = ?'; params.push(filters.category); }
  if (filters.status) { query += ' AND p.status = ?'; params.push(filters.status); }
  if (filters.search) {
    query += ' AND (p.serial_number LIKE ? OR p.model LIKE ? OR p.brand LIKE ?)';
    const s = `%${filters.search}%`;
    params.push(s, s, s);
  }

  query += ' ORDER BY p.created_at DESC';
  if (filters.limit) { query += ' LIMIT ?'; params.push(filters.limit); }

  return db.prepare(query).all(...params);
}

function getProductBySerial(serialNumber) {
  const db = getDb();
  return db.prepare('SELECT p.*, s.name as supplier_name FROM products p LEFT JOIN suppliers s ON p.supplier_id = s.id WHERE p.serial_number = ?').get(serialNumber);
}

function getProductById(id) {
  const db = getDb();
  return db.prepare('SELECT p.*, s.name as supplier_name FROM products p LEFT JOIN suppliers s ON p.supplier_id = s.id WHERE p.id = ?').get(id);
}

function updateProduct(id, data) {
  const db = getDb();
  const fields = [];
  const params = [];
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`);
      params.push(value);
    }
  }
  params.push(id);
  db.prepare(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`).run(...params);
  return { success: true };
}

function deleteProduct(id) {
  const db = getDb();
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return { success: true };
}

function getBrands() {
  const db = getDb();
  return db.prepare('SELECT DISTINCT brand FROM products ORDER BY brand').all().map(r => r.brand);
}

function getCategories() {
  const db = getDb();
  return ['Refrigerator', 'Washing Machine', 'Air Conditioner', 'LED TV', 'Microwave', 'Water Dispenser', 'Heater', 'Fan', 'Iron'];
}

function getWarrantyExpiringSoon(days = 30) {
  const db = getDb();
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  return db.prepare(`
    SELECT p.*, s.name as supplier_name 
    FROM products p LEFT JOIN suppliers s ON p.supplier_id = s.id 
    WHERE p.warranty_end_date <= ? AND p.warranty_end_date >= date('now') AND p.status = 'sold'
    ORDER BY p.warranty_end_date ASC
  `).all(futureDate.toISOString().split('T')[0]);
}

// ============ CUSTOMERS ============
function addCustomer(data) {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO customers (name, cnic, phone, address, city, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(data.name, data.cnic || null, data.phone, data.address || null, data.city || null, data.notes || null);
  return { id: result.lastInsertRowid };
}

function getCustomers(filters = {}) {
  const db = getDb();
  let query = 'SELECT * FROM customers WHERE 1=1';
  const params = [];
  if (filters.search) {
    query += ' AND (name LIKE ? OR phone LIKE ? OR cnic LIKE ?)';
    const s = `%${filters.search}%`;
    params.push(s, s, s);
  }
  query += ' ORDER BY created_at DESC';
  return db.prepare(query).all(...params);
}

function getCustomerById(id) {
  const db = getDb();
  return db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
}

function updateCustomer(id, data) {
  const db = getDb();
  const fields = [];
  const params = [];
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`);
      params.push(value);
    }
  }
  params.push(id);
  db.prepare(`UPDATE customers SET ${fields.join(', ')} WHERE id = ?`).run(...params);
  return { success: true };
}

// ============ SALES ============
function addSale(data) {
  const db = getDb();
  const invoiceNumber = generateInvoiceNumber();

  const result = db.prepare(`
    INSERT INTO sales (customer_id, product_id, sale_type, sale_price, discount, tax, total_amount, payment_received, exchange_product_id, exchange_value, salesman_id, invoice_number, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.customer_id || null, data.product_id, data.sale_type,
    data.sale_price, data.discount || 0, data.tax || 0,
    data.total_amount, data.payment_received || 0,
    data.exchange_product_id || null, data.exchange_value || 0,
    data.salesman_id || null, invoiceNumber, data.notes || null
  );

  db.prepare("UPDATE products SET status = 'sold' WHERE id = ?").run(data.product_id);

  return { id: result.lastInsertRowid, invoice_number: invoiceNumber };
}

function getSales(filters = {}) {
  const db = getDb();
  let query = `
    SELECT s.*, c.name as customer_name, c.phone as customer_phone,
           p.brand, p.model, p.serial_number, p.category,
           u.name as salesman_name
    FROM sales s
    LEFT JOIN customers c ON s.customer_id = c.id
    LEFT JOIN products p ON s.product_id = p.id
    LEFT JOIN users u ON s.salesman_id = u.id
    WHERE 1=1
  `;
  const params = [];
  if (filters.date_from) { query += ' AND DATE(s.created_at) >= ?'; params.push(filters.date_from); }
  if (filters.date_to) { query += ' AND DATE(s.created_at) <= ?'; params.push(filters.date_to); }
  if (filters.sale_type) { query += ' AND s.sale_type = ?'; params.push(filters.sale_type); }
  if (filters.search) {
    query += ' AND (s.invoice_number LIKE ? OR c.name LIKE ? OR p.serial_number LIKE ?)';
    const s = `%${filters.search}%`;
    params.push(s, s, s);
  }
  query += ' ORDER BY s.created_at DESC';
  return db.prepare(query).all(...params);
}

function getSaleById(id) {
  const db = getDb();
  return db.prepare(`
    SELECT s.*, c.name as customer_name, c.phone as customer_phone, c.address as customer_address,
           p.brand, p.model, p.serial_number, p.category, p.sale_price as listed_price,
           u.name as salesman_name
    FROM sales s
    LEFT JOIN customers c ON s.customer_id = c.id
    LEFT JOIN products p ON s.product_id = p.id
    LEFT JOIN users u ON s.salesman_id = u.id
    WHERE s.id = ?
  `).get(id);
}

// ============ QIST PLANS ============
function addQistPlan(data) {
  const db = getDb();
  const installmentAmount = (data.total_qist_amount) / data.num_installments;

  const planResult = db.prepare(`
    INSERT INTO qist_plans (sale_id, customer_id, product_id, total_price, down_payment, num_installments, installment_amount, interest_rate, total_qist_amount, duration_months, start_date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
  `).run(
    data.sale_id, data.customer_id, data.product_id,
    data.total_price, data.down_payment || 0,
    data.num_installments, installmentAmount,
    data.interest_rate || 0, data.total_qist_amount,
    data.duration_months, data.start_date
  );

  const planId = planResult.lastInsertRowid;
  const startDate = new Date(data.start_date);

  const insertPayment = db.prepare(`
    INSERT INTO qist_payments (qist_plan_id, installment_number, amount, due_date, status)
    VALUES (?, ?, ?, ?, 'pending')
  `);

  for (let i = 0; i < data.num_installments; i++) {
    const dueDate = new Date(startDate);
    dueDate.setMonth(dueDate.getMonth() + i);
    insertPayment.run(planId, i + 1, installmentAmount, dueDate.toISOString().split('T')[0]);
  }

  return { id: planId };
}

function getQistPlans(filters = {}) {
  const db = getDb();
  let query = `
    SELECT qp.*, c.name as customer_name, c.phone as customer_phone,
           p.brand, p.model, p.serial_number, p.category,
           s.invoice_number
    FROM qist_plans qp
    LEFT JOIN customers c ON qp.customer_id = c.id
    LEFT JOIN products p ON qp.product_id = p.id
    LEFT JOIN sales s ON qp.sale_id = s.id
    WHERE 1=1
  `;
  const params = [];
  if (filters.status) { query += ' AND qp.status = ?'; params.push(filters.status); }
  if (filters.customer_id) { query += ' AND qp.customer_id = ?'; params.push(filters.customer_id); }
  if (filters.search) {
    query += ' AND (c.name LIKE ? OR p.serial_number LIKE ? OR c.phone LIKE ?)';
    const s = `%${filters.search}%`;
    params.push(s, s, s);
  }
  query += ' ORDER BY qp.created_at DESC';
  return db.prepare(query).all(...params);
}

function getQistPlanById(id) {
  const db = getDb();
  return db.prepare(`
    SELECT qp.*, c.name as customer_name, c.phone as customer_phone, c.address as customer_address, c.cnic,
           p.brand, p.model, p.serial_number, p.category,
           s.invoice_number
    FROM qist_plans qp
    LEFT JOIN customers c ON qp.customer_id = c.id
    LEFT JOIN products p ON qp.product_id = p.id
    LEFT JOIN sales s ON qp.sale_id = s.id
    WHERE qp.id = ?
  `).get(id);
}

function getQistPayments(planId) {
  const db = getDb();
  return db.prepare(`
    SELECT qp.*, u.name as received_by_name
    FROM qist_payments qp
    LEFT JOIN users u ON qp.received_by = u.id
    WHERE qp.qist_plan_id = ?
    ORDER BY qp.installment_number ASC
  `).all(planId);
}

function collectQistPayment(data) {
  const db = getDb();
  db.prepare(`
    UPDATE qist_payments 
    SET amount_paid = ?, paid_date = ?, penalty = ?, status = 'paid', payment_mode = ?, received_by = ?, receipt_number = ?
    WHERE id = ?
  `).run(
    data.amount_paid, data.paid_date || new Date().toISOString().split('T')[0],
    data.penalty || 0, data.payment_mode || 'cash',
    data.received_by || null, data.receipt_number || generateReceiptNumber(),
    data.payment_id
  );

  const payment = db.prepare('SELECT * FROM qist_payments WHERE id = ?').get(data.payment_id);
  const allPayments = db.prepare('SELECT * FROM qist_payments WHERE qist_plan_id = ?').all(payment.qist_plan_id);
  const allPaid = allPayments.every(p => p.status === 'paid');

  if (allPaid) {
    db.prepare("UPDATE qist_plans SET status = 'completed' WHERE id = ?").run(payment.qist_plan_id);
  }

  return { success: true };
}

function getOverdueQistPayments() {
  const db = getDb();
  const today = new Date().toISOString().split('T')[0];
  return db.prepare(`
    SELECT qp.*, qpl.*, c.name as customer_name, c.phone as customer_phone,
           p.brand, p.model, p.serial_number
    FROM qist_payments qp
    JOIN qist_plans qpl ON qp.qist_plan_id = qpl.id
    LEFT JOIN customers c ON qpl.customer_id = c.id
    LEFT JOIN products p ON qpl.product_id = p.id
    WHERE qp.status IN ('pending', 'partial') AND qp.due_date < ?
    ORDER BY qp.due_date ASC
  `).all(today);
}

function getQistDashboard() {
  const db = getDb();
  const today = new Date().toISOString().split('T')[0];

  const activePlans = db.prepare("SELECT COUNT(*) as count FROM qist_plans WHERE status = 'active'").get().count;
  const totalCollected = db.prepare("SELECT COALESCE(SUM(amount_paid), 0) as total FROM qist_payments WHERE status = 'paid'").get().total;
  const totalPending = db.prepare("SELECT COALESCE(SUM(amount - amount_paid), 0) as total FROM qist_payments WHERE status IN ('pending', 'partial', 'overdue')").get().total;
  const overdueCount = db.prepare("SELECT COUNT(*) as count FROM qist_payments WHERE status IN ('pending', 'partial') AND due_date < ?").get(today).count;

  const recentPayments = db.prepare(`
    SELECT qp.*, c.name as customer_name, p.brand, p.model
    FROM qist_payments qp
    JOIN qist_plans qpl ON qp.qist_plan_id = qpl.id
    LEFT JOIN customers c ON qpl.customer_id = c.id
    LEFT JOIN products p ON qpl.product_id = p.id
    WHERE qp.status = 'paid'
    ORDER BY qp.paid_date DESC LIMIT 10
  `).all();

  return { activePlans, totalCollected, totalPending, overdueCount, recentPayments };
}

// ============ DELIVERIES ============
function addDelivery(data) {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO deliveries (sale_id, customer_id, delivery_date, time_slot, address, contact_number, special_instructions, assigned_to, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
  `).run(
    data.sale_id, data.customer_id, data.delivery_date,
    data.time_slot || null, data.address, data.contact_number,
    data.special_instructions || null, data.assigned_to || null
  );
  return { id: result.lastInsertRowid };
}

function getDeliveries(filters = {}) {
  const db = getDb();
  let query = `
    SELECT d.*, c.name as customer_name, u.name as assigned_to_name,
           p.brand, p.model, p.serial_number, s.invoice_number
    FROM deliveries d
    LEFT JOIN customers c ON d.customer_id = c.id
    LEFT JOIN users u ON d.assigned_to = u.id
    LEFT JOIN sales s ON d.sale_id = s.id
    LEFT JOIN products p ON s.product_id = p.id
    WHERE 1=1
  `;
  const params = [];
  if (filters.status) { query += ' AND d.status = ?'; params.push(filters.status); }
  if (filters.date) { query += ' AND d.delivery_date = ?'; params.push(filters.date); }
  if (filters.assigned_to) { query += ' AND d.assigned_to = ?'; params.push(filters.assigned_to); }
  query += ' ORDER BY d.delivery_date DESC, d.created_at DESC';
  return db.prepare(query).all(...params);
}

function updateDeliveryStatus(id, status, data = {}) {
  const db = getDb();
  const updates = ['status = ?'];
  const params = [status];

  if (status === 'dispatched') { updates.push('dispatched_at = datetime("now")'); }
  if (status === 'delivered') {
    updates.push('delivered_at = datetime("now")');
    if (data.delivery_confirmed_by) { updates.push('delivery_confirmed_by = ?'); params.push(data.delivery_confirmed_by); }
  }

  params.push(id);
  db.prepare(`UPDATE deliveries SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  return { success: true };
}

// ============ SUPPLIERS ============
function addSupplier(data) {
  const db = getDb();
  const result = db.prepare('INSERT INTO suppliers (name, contact, phone, address) VALUES (?, ?, ?, ?)').run(data.name, data.contact || null, data.phone || null, data.address || null);
  return { id: result.lastInsertRowid };
}

function getSuppliers() {
  const db = getDb();
  return db.prepare('SELECT * FROM suppliers ORDER BY name').all();
}

// ============ USERS ============
function addUser(data) {
  const db = getDb();
  const result = db.prepare('INSERT INTO users (name, role, username, password) VALUES (?, ?, ?, ?)').run(data.name, data.role, data.username, data.password);
  return { id: result.lastInsertRowid };
}

function getUsers() {
  const db = getDb();
  return db.prepare('SELECT id, name, role, username, active, created_at FROM users ORDER BY name').all();
}

function loginUser(username, password) {
  const db = getDb();
  return db.prepare('SELECT id, name, role, username FROM users WHERE username = ? AND password = ? AND active = 1').get(username, password);
}

// ============ EXCHANGE ============
function addExchangeProduct(data) {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO exchange_products (sale_id, product_name, brand, model, condition, exchange_value, customer_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(data.sale_id || null, data.product_name, data.brand || null, data.model || null, data.condition || null, data.exchange_value, data.customer_id || null);
  return { id: result.lastInsertRowid };
}

function getExchangeProducts() {
  const db = getDb();
  return db.prepare('SELECT * FROM exchange_products ORDER BY created_at DESC').all();
}

// ============ WARRANTY CLAIMS ============
function addWarrantyClaim(data) {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO warranty_claims (product_id, customer_id, claim_date, issue_description, status)
    VALUES (?, ?, ?, ?, 'pending')
  `).run(data.product_id, data.customer_id || null, data.claim_date, data.issue_description);
  return { id: result.lastInsertRowid };
}

function getWarrantyClaims() {
  const db = getDb();
  return db.prepare(`
    SELECT wc.*, p.brand, p.model, p.serial_number, c.name as customer_name, c.phone as customer_phone
    FROM warranty_claims wc
    LEFT JOIN products p ON wc.product_id = p.id
    LEFT JOIN customers c ON wc.customer_id = c.id
    ORDER BY wc.created_at DESC
  `).all();
}

function updateWarrantyClaimStatus(id, status, resolution = null) {
  const db = getDb();
  const params = [status];
  let query = 'UPDATE warranty_claims SET status = ?';
  if (resolution) { query += ', resolution = ?, resolved_date = date("now")'; params.push(resolution); }
  query += ' WHERE id = ?';
  params.push(id);
  db.prepare(query).run(...params);
  return { success: true };
}

// ============ REPORTS ============
function getSalesReport(filters = {}) {
  const db = getDb();
  let whereClause = 'WHERE 1=1';
  const params = [];
  if (filters.date_from) { whereClause += ' AND DATE(s.created_at) >= ?'; params.push(filters.date_from); }
  if (filters.date_to) { whereClause += ' AND DATE(s.created_at) <= ?'; params.push(filters.date_to); }

  const dailySales = db.prepare(`
    SELECT DATE(s.created_at) as date, 
           COUNT(*) as total_sales,
           SUM(s.total_amount) as total_amount,
           SUM(CASE WHEN s.sale_type = 'cash' THEN s.total_amount ELSE 0 END) as cash_sales,
           SUM(CASE WHEN s.sale_type = 'qist' THEN s.total_amount ELSE 0 END) as qist_sales
    FROM sales s ${whereClause}
    GROUP BY DATE(s.created_at)
    ORDER BY date DESC
  `).all(...params);

  const brandSales = db.prepare(`
    SELECT p.brand, COUNT(*) as count, SUM(s.total_amount) as total_amount
    FROM sales s
    LEFT JOIN products p ON s.product_id = p.id
    ${whereClause}
    GROUP BY p.brand
    ORDER BY total_amount DESC
  `).all(...params);

  const categorySales = db.prepare(`
    SELECT p.category, COUNT(*) as count, SUM(s.total_amount) as total_amount
    FROM sales s
    LEFT JOIN products p ON s.product_id = p.id
    ${whereClause}
    GROUP BY p.category
    ORDER BY total_amount DESC
  `).all(...params);

  const totalRevenue = db.prepare(`SELECT COALESCE(SUM(total_amount), 0) as total FROM sales s ${whereClause}`).get(...params).total;
  const totalCash = db.prepare(`SELECT COALESCE(SUM(total_amount), 0) as total FROM sales s ${whereClause} AND sale_type = 'cash'`).get(...params).total;
  const totalQist = db.prepare(`SELECT COALESCE(SUM(total_amount), 0) as total FROM sales s ${whereClause} AND sale_type = 'qist'`).get(...params).total;
  const totalSales = db.prepare(`SELECT COUNT(*) as count FROM sales s ${whereClause}`).get(...params).count;

  return { dailySales, brandSales, categorySales, totalRevenue, totalCash, totalQist, totalSales };
}

function getInventoryReport() {
  const db = getDb();
  const inStock = db.prepare("SELECT COUNT(*) as count, COALESCE(SUM(sale_price), 0) as value FROM products WHERE status = 'in_stock'").get();
  const sold = db.prepare("SELECT COUNT(*) as count FROM products WHERE status = 'sold'").get();
  const brandWise = db.prepare("SELECT brand, COUNT(*) as count FROM products WHERE status = 'in_stock' GROUP BY brand ORDER BY count DESC").all();
  const categoryWise = db.prepare("SELECT category, COUNT(*) as count FROM products WHERE status = 'in_stock' GROUP BY category ORDER BY count DESC").all();
  return { inStock, sold, brandWise, categoryWise };
}

function getSettings() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM settings').all();
  const settings = {};
  rows.forEach(r => { settings[r.setting_key] = r.setting_value; });
  return settings;
}

function updateSetting(key, value) {
  const db = getDb();
  db.prepare('INSERT OR REPLACE INTO settings (setting_key, setting_value, updated_at) VALUES (?, ?, datetime("now"))').run(key, value);
  return { success: true };
}

module.exports = {
  addProduct, getProducts, getProductBySerial, getProductById, updateProduct, deleteProduct,
  getBrands, getCategories, getWarrantyExpiringSoon,
  addCustomer, getCustomers, getCustomerById, updateCustomer,
  addSale, getSales, getSaleById,
  addQistPlan, getQistPlans, getQistPlanById, getQistPayments, collectQistPayment, getOverdueQistPayments, getQistDashboard,
  addDelivery, getDeliveries, updateDeliveryStatus,
  addSupplier, getSuppliers,
  addUser, getUsers, loginUser,
  addExchangeProduct, getExchangeProducts,
  addWarrantyClaim, getWarrantyClaims, updateWarrantyClaimStatus,
  getSalesReport, getInventoryReport, getSettings, updateSetting
};
