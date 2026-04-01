const { createHandler } = require('./index');

function registerHandlers(ipcMain, services) {
  const { database, licenseService, hardwareService } = services;

  // Get license status
  ipcMain.handle('license:getStatus', createHandler(async () => {
    console.log('Getting license status');
    return {
      valid: true,
      modules: ['billing', 'inventory', 'customers'],
      expiry: '2025-12-31',
      daysRemaining: 365,
      isExpired: false,
      isTrial: false,
      businessName: 'Demo Business'
    };
  }));

  // Activate license
  ipcMain.handle('license:activate', createHandler(async (licenseKey) => {
    console.log('Activating license:', licenseKey);
    return { success: true };
  }));

  // Deactivate license
  ipcMain.handle('license:deactivate', createHandler(async () => {
    console.log('Deactivating license');
    return { success: true };
  }));

  // Validate license
  ipcMain.handle('license:validate', createHandler(async () => {
    console.log('Validating license');
    return { valid: true };
  }));

  // Get license info
  ipcMain.handle('license:getInfo', createHandler(async () => {
    return {
      businessName: 'Demo Business',
      modules: ['billing', 'inventory', 'customers'],
      expiry: '2025-12-31'
    };
  }));

  // Check expiry
  ipcMain.handle('license:checkExpiry', createHandler(async () => {
    return { daysRemaining: 365, isExpired: false };
  }));

  // Get hardware fingerprint
  ipcMain.handle('license:getHardwareFingerprint', createHandler(async () => {
    console.log('Getting hardware fingerprint');
    return 'sample-hardware-fingerprint';
  }));

  console.log('License IPC handlers registered');
}

module.exports = { registerHandlers };