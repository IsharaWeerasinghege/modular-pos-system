const { createHandler } = require('./index');

function registerHandlers(ipcMain, services) {
  const { database } = services;

  // Get daily sales
  ipcMain.handle('reports:getDailySales', createHandler(async (date) => {
    console.log('Getting daily sales for date:', date);
    return { total_sales: 0, total_invoices: 0 };
  }));

  // Get monthly sales
  ipcMain.handle('reports:getMonthlySales', createHandler(async (year, month) => {
    console.log('Getting monthly sales for:', year, month);
    return { total_sales: 0, total_invoices: 0 };
  }));

  // Other report handlers...
  ipcMain.handle('reports:getAnnualSales', createHandler(async (year) => {
    return { total_sales: 0, total_invoices: 0 };
  }));

  ipcMain.handle('reports:getItemWiseReport', createHandler(async (dateRange) => {
    return [];
  }));

  ipcMain.handle('reports:getCategoryWiseReport', createHandler(async (dateRange) => {
    return [];
  }));

  ipcMain.handle('reports:getProfitLossReport', createHandler(async (dateRange) => {
    return { profit: 0, loss: 0 };
  }));

  ipcMain.handle('reports:getStockReport', createHandler(async () => {
    return [];
  }));

  ipcMain.handle('reports:getCashierReport', createHandler(async (cashierId, dateRange) => {
    return { total_sales: 0, total_transactions: 0 };
  }));

  ipcMain.handle('reports:getCustomerReport', createHandler(async (customerId) => {
    return { total_purchases: 0, total_amount: 0 };
  }));

  ipcMain.handle('reports:exportReport', createHandler(async (reportType, data, format) => {
    console.log('Exporting report:', reportType, format);
    return { success: true, filePath: '/tmp/report.pdf' };
  }));

  console.log('Reports IPC handlers registered');
}

module.exports = { registerHandlers };