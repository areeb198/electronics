const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // Products
  addProduct: (data) => ipcRenderer.invoke('add-product', data),
  getProducts: (filters) => ipcRenderer.invoke('get-products', filters),
  getProductBySerial: (serial) => ipcRenderer.invoke('get-product-by-serial', serial),
  getProductById: (id) => ipcRenderer.invoke('get-product-by-id', id),
  updateProduct: (id, data) => ipcRenderer.invoke('update-product', id, data),
  deleteProduct: (id) => ipcRenderer.invoke('delete-product', id),
  getBrands: () => ipcRenderer.invoke('get-brands'),
  getCategories: () => ipcRenderer.invoke('get-categories'),
  getWarrantyExpiringSoon: (days) => ipcRenderer.invoke('get-warranty-expiring-soon', days),

  // Customers
  addCustomer: (data) => ipcRenderer.invoke('add-customer', data),
  getCustomers: (filters) => ipcRenderer.invoke('get-customers', filters),
  getCustomerById: (id) => ipcRenderer.invoke('get-customer-by-id', id),
  updateCustomer: (id, data) => ipcRenderer.invoke('update-customer', id, data),

  // Sales
  addSale: (data) => ipcRenderer.invoke('add-sale', data),
  getSales: (filters) => ipcRenderer.invoke('get-sales', filters),
  getSaleById: (id) => ipcRenderer.invoke('get-sale-by-id', id),

  // Qist
  addQistPlan: (data) => ipcRenderer.invoke('add-qist-plan', data),
  getQistPlans: (filters) => ipcRenderer.invoke('get-qist-plans', filters),
  getQistPlanById: (id) => ipcRenderer.invoke('get-qist-plan-by-id', id),
  getQistPayments: (planId) => ipcRenderer.invoke('get-qist-payments', planId),
  collectQistPayment: (data) => ipcRenderer.invoke('collect-qist-payment', data),
  getOverdueQistPayments: () => ipcRenderer.invoke('get-overdue-qist-payments'),
  getQistDashboard: () => ipcRenderer.invoke('get-qist-dashboard'),

  // Deliveries
  addDelivery: (data) => ipcRenderer.invoke('add-delivery', data),
  getDeliveries: (filters) => ipcRenderer.invoke('get-deliveries', filters),
  updateDeliveryStatus: (id, status, data) => ipcRenderer.invoke('update-delivery-status', id, status, data),

  // Suppliers
  addSupplier: (data) => ipcRenderer.invoke('add-supplier', data),
  getSuppliers: () => ipcRenderer.invoke('get-suppliers'),

  // Users
  addUser: (data) => ipcRenderer.invoke('add-user', data),
  getUsers: () => ipcRenderer.invoke('get-users'),
  loginUser: (username, password) => ipcRenderer.invoke('login-user', username, password),

  // Exchange
  addExchangeProduct: (data) => ipcRenderer.invoke('add-exchange-product', data),
  getExchangeProducts: () => ipcRenderer.invoke('get-exchange-products'),

  // Warranty Claims
  addWarrantyClaim: (data) => ipcRenderer.invoke('add-warranty-claim', data),
  getWarrantyClaims: () => ipcRenderer.invoke('get-warranty-claims'),
  updateWarrantyClaimStatus: (id, status, resolution) => ipcRenderer.invoke('update-warranty-claim-status', id, status, resolution),

  // Reports
  getSalesReport: (filters) => ipcRenderer.invoke('get-sales-report', filters),
  getInventoryReport: () => ipcRenderer.invoke('get-inventory-report'),

  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  updateSetting: (key, value) => ipcRenderer.invoke('update-setting', key, value),
});
