const { createHandler } = require('./index');

function registerHandlers(ipcMain, services) {
  const { printerService } = services;

  // Print receipt
  ipcMain.handle('printer:printReceipt', createHandler(async (receiptData) => {
    console.log('Printing receipt:', receiptData);
    return { success: true };
  }));

  // Print kitchen ticket
  ipcMain.handle('printer:printKitchenTicket', createHandler(async (ticketData) => {
    console.log('Printing kitchen ticket:', ticketData);
    return { success: true };
  }));

  // Test print
  ipcMain.handle('printer:testPrint', createHandler(async () => {
    console.log('Test printing');
    return { success: true };
  }));

  // Get available printers
  ipcMain.handle('printer:getAvailablePrinters', createHandler(async () => {
    return [{ name: 'Default Printer', id: 'default' }];
  }));

  // Configure printer
  ipcMain.handle('printer:configurePrinter', createHandler(async (printerConfig) => {
    console.log('Configuring printer:', printerConfig);
    return { success: true };
  }));

  // Get printer status
  ipcMain.handle('printer:getPrinterStatus', createHandler(async (printerId) => {
    console.log('Getting printer status:', printerId);
    return { status: 'online', ready: true };
  }));

  console.log('Printer IPC handlers registered');
}

module.exports = { registerHandlers };