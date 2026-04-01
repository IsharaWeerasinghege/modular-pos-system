const { ipcMain } = require('electron');
const database = require('../services/database');
const licenseService = require('../services/license.service');
const hardwareService = require('../services/hardware');
const backupService = require('../services/backup.service');
const printerService = require('../services/printer.service');
const updaterService = require('../services/updater.service');
const multistationService = require('../services/multistation.service');
const ntpService = require('../services/ntp.service');

// Import individual handler modules
const authHandlers = require('./auth.ipc');
const billingHandlers = require('./billing.ipc');
const inventoryHandlers = require('./inventory.ipc');
const customersHandlers = require('./customers.ipc');
const suppliersHandlers = require('./suppliers.ipc');
const reportsHandlers = require('./reports.ipc');
const settingsHandlers = require('./settings.ipc');
const backupHandlers = require('./backup.ipc');
const licenseHandlers = require('./license.ipc');
const printerHandlers = require('./printer.ipc');
const multistationHandlers = require('./multistation.ipc');

// Services object to pass to handlers
const services = {
  database,
  licenseService,
  hardwareService,
  backupService,
  printerService,
  updaterService,
  multistationService,
  ntpService
};

function registerAllHandlers() {
  try {
    console.log('Registering IPC handlers...');

    // Register all handler modules
    authHandlers.registerHandlers(ipcMain, services);
    billingHandlers.registerHandlers(ipcMain, services);
    inventoryHandlers.registerHandlers(ipcMain, services);
    customersHandlers.registerHandlers(ipcMain, services);
    suppliersHandlers.registerHandlers(ipcMain, services);
    reportsHandlers.registerHandlers(ipcMain, services);
    settingsHandlers.registerHandlers(ipcMain, services);
    backupHandlers.registerHandlers(ipcMain, services);
    licenseHandlers.registerHandlers(ipcMain, services);
    printerHandlers.registerHandlers(ipcMain, services);
    multistationHandlers.registerHandlers(ipcMain, services);

    console.log('All IPC handlers registered successfully');
  } catch (error) {
    console.error('Failed to register IPC handlers:', error);
    throw error;
  }
}

// Error handling wrapper for IPC handlers
function createHandler(handlerFn) {
  return async (event, ...args) => {
    try {
      const result = await handlerFn(...args);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      console.error('IPC Handler Error:', error);
      return {
        success: false,
        error: {
          message: error.message,
          code: error.code || 'UNKNOWN_ERROR',
          stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        }
      };
    }
  };
}

module.exports = {
  registerAllHandlers,
  createHandler,
  services
};