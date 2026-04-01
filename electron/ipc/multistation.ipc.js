const { createHandler } = require('./index');

function registerHandlers(ipcMain, services) {
  const { multistationService } = services;

  // Start server
  ipcMain.handle('multistation:startServer', createHandler(async (config) => {
    console.log('Starting multistation server:', config);
    return { success: true, port: 3001 };
  }));

  // Stop server
  ipcMain.handle('multistation:stopServer', createHandler(async () => {
    console.log('Stopping multistation server');
    return { success: true };
  }));

  // Connect to server
  ipcMain.handle('multistation:connectToServer', createHandler(async (serverAddress) => {
    console.log('Connecting to server:', serverAddress);
    return { success: true };
  }));

  // Disconnect
  ipcMain.handle('multistation:disconnect', createHandler(async () => {
    console.log('Disconnecting from server');
    return { success: true };
  }));

  // Get connected stations
  ipcMain.handle('multistation:getConnectedStations', createHandler(async () => {
    return [];
  }));

  // Sync data
  ipcMain.handle('multistation:syncData', createHandler(async () => {
    console.log('Syncing data');
    return { success: true };
  }));

  // Broadcast message
  ipcMain.handle('multistation:broadcastMessage', createHandler(async (message) => {
    console.log('Broadcasting message:', message);
    return { success: true };
  }));

  console.log('Multistation IPC handlers registered');
}

module.exports = { registerHandlers };