const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { initDatabase, getDb } = require('./db/schema');
const handlers = require('./db/handlers');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'Electronics & Home Appliance Store',
    icon: path.join(__dirname, 'icon.png'),
    show: false,
  });

  if (process.env.NODE_ENV === 'development' || process.argv.includes('--dev')) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(() => {
  initDatabase();
  registerIpcHandlers();
  createWindow();
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

function registerIpcHandlers() {
  ipcMain.handle('add-product', (_, data) => handlers.addProduct(data));
  ipcMain.handle('get-products', (_, filters) => handlers.getProducts(filters));
  ipcMain.handle('get-product-by-serial', (_, serial) => handlers.getProductBySerial(serial));
  ipcMain.handle('get-product-by-id', (_, id) => handlers.getProductById(id));
  ipcMain.handle('update-product', (_, id, data) => handlers.updateProduct(id, data));
  ipcMain.handle('delete-product', (_, id) => handlers.deleteProduct(id));
  ipcMain.handle('get-brands', () => handlers.getBrands());
  ipcMain.handle('get-categories', () => handlers.getCategories());
  ipcMain.handle('get-warranty-expiring-soon', (_, days) => handlers.getWarrantyExpiringSoon(days));
  ipcMain.handle('add-customer', (_, data) => handlers.addCustomer(data));
  ipcMain.handle('get-customers', (_, filters) => handlers.getCustomers(filters));
  ipcMain.handle('get-customer-by-id', (_, id) => handlers.getCustomerById(id));
  ipcMain.handle('update-customer', (_, id, data) => handlers.updateCustomer(id, data));
  ipcMain.handle('add-sale', (_, data) => handlers.addSale(data));
  ipcMain.handle('get-sales', (_, filters) => handlers.getSales(filters));
  ipcMain.handle('get-sale-by-id', (_, id) => handlers.getSaleById(id));
  ipcMain.handle('add-qist-plan', (_, data) => handlers.addQistPlan(data));
  ipcMain.handle('get-qist-plans', (_, filters) => handlers.getQistPlans(filters));
  ipcMain.handle('get-qist-plan-by-id', (_, id) => handlers.getQistPlanById(id));
  ipcMain.handle('get-qist-payments', (_, planId) => handlers.getQistPayments(planId));
  ipcMain.handle('collect-qist-payment', (_, data) => handlers.collectQistPayment(data));
  ipcMain.handle('get-overdue-qist-payments', () => handlers.getOverdueQistPayments());
  ipcMain.handle('get-qist-dashboard', () => handlers.getQistDashboard());
  ipcMain.handle('add-delivery', (_, data) => handlers.addDelivery(data));
  ipcMain.handle('get-deliveries', (_, filters) => handlers.getDeliveries(filters));
  ipcMain.handle('update-delivery-status', (_, id, status, data) => handlers.updateDeliveryStatus(id, status, data));
  ipcMain.handle('add-supplier', (_, data) => handlers.addSupplier(data));
  ipcMain.handle('get-suppliers', () => handlers.getSuppliers());
  ipcMain.handle('add-user', (_, data) => handlers.addUser(data));
  ipcMain.handle('get-users', () => handlers.getUsers());
  ipcMain.handle('login-user', (_, username, password) => handlers.loginUser(username, password));
  ipcMain.handle('add-exchange-product', (_, data) => handlers.addExchangeProduct(data));
  ipcMain.handle('get-exchange-products', () => handlers.getExchangeProducts());
  ipcMain.handle('add-warranty-claim', (_, data) => handlers.addWarrantyClaim(data));
  ipcMain.handle('get-warranty-claims', () => handlers.getWarrantyClaims());
  ipcMain.handle('update-warranty-claim-status', (_, id, status, resolution) => handlers.updateWarrantyClaimStatus(id, status, resolution));
  ipcMain.handle('get-sales-report', (_, filters) => handlers.getSalesReport(filters));
  ipcMain.handle('get-inventory-report', () => handlers.getInventoryReport());
  ipcMain.handle('get-settings', () => handlers.getSettings());
  ipcMain.handle('update-setting', (_, key, value) => handlers.updateSetting(key, value));
}
