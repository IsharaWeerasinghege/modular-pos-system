const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Auth APIs
  auth: {
    login: (credentials) => ipcRenderer.invoke('auth:login', credentials),
    logout: () => ipcRenderer.invoke('auth:logout'),
    getCurrentUser: () => ipcRenderer.invoke('auth:getCurrentUser'),
    createUser: (userData) => ipcRenderer.invoke('auth:createUser', userData),
    updateUser: (userId, userData) => ipcRenderer.invoke('auth:updateUser', userId, userData),
    deleteUser: (userId) => ipcRenderer.invoke('auth:deleteUser', userId),
    getAllUsers: () => ipcRenderer.invoke('auth:getAllUsers'),
    changePassword: (userId, oldPassword, newPassword) => ipcRenderer.invoke('auth:changePassword', userId, oldPassword, newPassword),
    validateSession: (sessionToken) => ipcRenderer.invoke('auth:validateSession', sessionToken),
    refreshSession: () => ipcRenderer.invoke('auth:refreshSession')
  },

  // Billing APIs
  billing: {
    createInvoice: (invoiceData) => ipcRenderer.invoke('billing:createInvoice', invoiceData),
    getInvoice: (invoiceId) => ipcRenderer.invoke('billing:getInvoice', invoiceId),
    updateInvoice: (invoiceId, invoiceData) => ipcRenderer.invoke('billing:updateInvoice', invoiceId, invoiceData),
    deleteInvoice: (invoiceId) => ipcRenderer.invoke('billing:deleteInvoice', invoiceId),
    getAllInvoices: (filters) => ipcRenderer.invoke('billing:getAllInvoices', filters),
    holdInvoice: (invoiceData) => ipcRenderer.invoke('billing:holdInvoice', invoiceData),
    getHeldInvoices: () => ipcRenderer.invoke('billing:getHeldInvoices'),
    resumeInvoice: (holdId) => ipcRenderer.invoke('billing:resumeInvoice', holdId),
    voidInvoice: (invoiceId, reason) => ipcRenderer.invoke('billing:voidInvoice', invoiceId, reason),
    processPayment: (paymentData) => ipcRenderer.invoke('billing:processPayment', paymentData),
    getTodaysSales: () => ipcRenderer.invoke('billing:getTodaysSales'),
    searchInvoices: (query) => ipcRenderer.invoke('billing:searchInvoices', query)
  },

  // Inventory APIs
  inventory: {
    createProduct: (productData) => ipcRenderer.invoke('inventory:createProduct', productData),
    getProduct: (productId) => ipcRenderer.invoke('inventory:getProduct', productId),
    updateProduct: (productId, productData) => ipcRenderer.invoke('inventory:updateProduct', productId, productData),
    deleteProduct: (productId) => ipcRenderer.invoke('inventory:deleteProduct', productId),
    getAllProducts: (filters) => ipcRenderer.invoke('inventory:getAllProducts', filters),
    searchProducts: (query) => ipcRenderer.invoke('inventory:searchProducts', query),
    adjustStock: (adjustmentData) => ipcRenderer.invoke('inventory:adjustStock', adjustmentData),
    getStockMovements: (productId) => ipcRenderer.invoke('inventory:getStockMovements', productId),
    getLowStockItems: () => ipcRenderer.invoke('inventory:getLowStockItems'),
    createCategory: (categoryData) => ipcRenderer.invoke('inventory:createCategory', categoryData),
    getAllCategories: () => ipcRenderer.invoke('inventory:getAllCategories'),
    updateCategory: (categoryId, categoryData) => ipcRenderer.invoke('inventory:updateCategory', categoryId, categoryData),
    deleteCategory: (categoryId) => ipcRenderer.invoke('inventory:deleteCategory', categoryId)
  },

  // Customer APIs
  customers: {
    createCustomer: (customerData) => ipcRenderer.invoke('customers:createCustomer', customerData),
    getCustomer: (customerId) => ipcRenderer.invoke('customers:getCustomer', customerId),
    updateCustomer: (customerId, customerData) => ipcRenderer.invoke('customers:updateCustomer', customerId, customerData),
    deleteCustomer: (customerId) => ipcRenderer.invoke('customers:deleteCustomer', customerId),
    getAllCustomers: (filters) => ipcRenderer.invoke('customers:getAllCustomers', filters),
    searchCustomers: (query) => ipcRenderer.invoke('customers:searchCustomers', query),
    getCustomerHistory: (customerId) => ipcRenderer.invoke('customers:getCustomerHistory', customerId),
    updateLoyaltyPoints: (customerId, points) => ipcRenderer.invoke('customers:updateLoyaltyPoints', customerId, points)
  },

  // Supplier APIs
  suppliers: {
    createSupplier: (supplierData) => ipcRenderer.invoke('suppliers:createSupplier', supplierData),
    getSupplier: (supplierId) => ipcRenderer.invoke('suppliers:getSupplier', supplierId),
    updateSupplier: (supplierId, supplierData) => ipcRenderer.invoke('suppliers:updateSupplier', supplierId, supplierData),
    deleteSupplier: (supplierId) => ipcRenderer.invoke('suppliers:deleteSupplier', supplierId),
    getAllSuppliers: (filters) => ipcRenderer.invoke('suppliers:getAllSuppliers', filters),
    searchSuppliers: (query) => ipcRenderer.invoke('suppliers:searchSuppliers', query),
    createPurchaseOrder: (orderData) => ipcRenderer.invoke('suppliers:createPurchaseOrder', orderData),
    getPurchaseOrders: (supplierId) => ipcRenderer.invoke('suppliers:getPurchaseOrders', supplierId),
    updatePurchaseOrder: (orderId, orderData) => ipcRenderer.invoke('suppliers:updatePurchaseOrder', orderId, orderData)
  },

  // Reports APIs
  reports: {
    getDailySales: (date) => ipcRenderer.invoke('reports:getDailySales', date),
    getMonthlySales: (year, month) => ipcRenderer.invoke('reports:getMonthlySales', year, month),
    getAnnualSales: (year) => ipcRenderer.invoke('reports:getAnnualSales', year),
    getItemWiseReport: (dateRange) => ipcRenderer.invoke('reports:getItemWiseReport', dateRange),
    getCategoryWiseReport: (dateRange) => ipcRenderer.invoke('reports:getCategoryWiseReport', dateRange),
    getProfitLossReport: (dateRange) => ipcRenderer.invoke('reports:getProfitLossReport', dateRange),
    getStockReport: () => ipcRenderer.invoke('reports:getStockReport'),
    getCashierReport: (cashierId, dateRange) => ipcRenderer.invoke('reports:getCashierReport', cashierId, dateRange),
    getCustomerReport: (customerId) => ipcRenderer.invoke('reports:getCustomerReport', customerId),
    exportReport: (reportType, data, format) => ipcRenderer.invoke('reports:exportReport', reportType, data, format)
  },

  // Settings APIs
  settings: {
    getSetting: (key) => ipcRenderer.invoke('settings:getSetting', key),
    setSetting: (key, value) => ipcRenderer.invoke('settings:setSetting', key, value),
    getAllSettings: () => ipcRenderer.invoke('settings:getAllSettings'),
    updateSettings: (settings) => ipcRenderer.invoke('settings:updateSettings', settings),
    resetSettings: () => ipcRenderer.invoke('settings:resetSettings'),
    exportSettings: () => ipcRenderer.invoke('settings:exportSettings'),
    importSettings: (settingsData) => ipcRenderer.invoke('settings:importSettings', settingsData)
  },

  // Backup APIs
  backup: {
    createBackup: (options) => ipcRenderer.invoke('backup:createBackup', options),
    restoreBackup: (backupPath) => ipcRenderer.invoke('backup:restoreBackup', backupPath),
    getBackupHistory: () => ipcRenderer.invoke('backup:getBackupHistory'),
    scheduleAutoBackup: (schedule) => ipcRenderer.invoke('backup:scheduleAutoBackup', schedule),
    uploadToGoogleDrive: (backupPath) => ipcRenderer.invoke('backup:uploadToGoogleDrive', backupPath),
    listGoogleDriveBackups: () => ipcRenderer.invoke('backup:listGoogleDriveBackups'),
    downloadFromGoogleDrive: (fileId) => ipcRenderer.invoke('backup:downloadFromGoogleDrive', fileId),
    setupGoogleDrive: (credentials) => ipcRenderer.invoke('backup:setupGoogleDrive', credentials)
  },

  // License APIs
  license: {
    getStatus: () => ipcRenderer.invoke('license:getStatus'),
    activate: (licenseKey) => ipcRenderer.invoke('license:activate', licenseKey),
    deactivate: () => ipcRenderer.invoke('license:deactivate'),
    validate: () => ipcRenderer.invoke('license:validate'),
    getInfo: () => ipcRenderer.invoke('license:getInfo'),
    checkExpiry: () => ipcRenderer.invoke('license:checkExpiry'),
    getHardwareFingerprint: () => ipcRenderer.invoke('license:getHardwareFingerprint')
  },

  // Printer APIs
  printer: {
    printReceipt: (receiptData) => ipcRenderer.invoke('printer:printReceipt', receiptData),
    printKitchenTicket: (ticketData) => ipcRenderer.invoke('printer:printKitchenTicket', ticketData),
    testPrint: () => ipcRenderer.invoke('printer:testPrint'),
    getAvailablePrinters: () => ipcRenderer.invoke('printer:getAvailablePrinters'),
    configurePrinter: (printerConfig) => ipcRenderer.invoke('printer:configurePrinter', printerConfig),
    getPrinterStatus: (printerId) => ipcRenderer.invoke('printer:getPrinterStatus', printerId)
  },

  // Multi-station APIs
  multistation: {
    startServer: (config) => ipcRenderer.invoke('multistation:startServer', config),
    stopServer: () => ipcRenderer.invoke('multistation:stopServer'),
    connectToServer: (serverAddress) => ipcRenderer.invoke('multistation:connectToServer', serverAddress),
    disconnect: () => ipcRenderer.invoke('multistation:disconnect'),
    getConnectedStations: () => ipcRenderer.invoke('multistation:getConnectedStations'),
    syncData: () => ipcRenderer.invoke('multistation:syncData'),
    broadcastMessage: (message) => ipcRenderer.invoke('multistation:broadcastMessage', message)
  },

  // Event listeners for IPC communications
  onLicenseStatus: (callback) => {
    ipcRenderer.on('license:statusChanged', (event, status) => callback(status));
    return () => ipcRenderer.removeAllListeners('license:statusChanged');
  },

  onUpdateAvailable: (callback) => {
    ipcRenderer.on('updater:updateAvailable', (event, info) => callback(info));
    return () => ipcRenderer.removeAllListeners('updater:updateAvailable');
  },

  onLowStockAlert: (callback) => {
    ipcRenderer.on('inventory:lowStockAlert', (event, items) => callback(items));
    return () => ipcRenderer.removeAllListeners('inventory:lowStockAlert');
  },

  onMultiStationMessage: (callback) => {
    ipcRenderer.on('multistation:message', (event, message) => callback(message));
    return () => ipcRenderer.removeAllListeners('multistation:message');
  },

  onBackupComplete: (callback) => {
    ipcRenderer.on('backup:complete', (event, result) => callback(result));
    return () => ipcRenderer.removeAllListeners('backup:complete');
  },

  onPrintStatus: (callback) => {
    ipcRenderer.on('printer:status', (event, status) => callback(status));
    return () => ipcRenderer.removeAllListeners('printer:status');
  }
});