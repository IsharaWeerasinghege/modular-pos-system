const { createHandler } = require('./index');

function registerHandlers(ipcMain, services) {
  const { database, backupService } = services;

  // Create backup
  ipcMain.handle('backup:createBackup', createHandler(async (options) => {
    console.log('Creating backup with options:', options);
    return { success: true, backupPath: '/tmp/backup.db' };
  }));

  // Restore backup
  ipcMain.handle('backup:restoreBackup', createHandler(async (backupPath) => {
    console.log('Restoring backup from:', backupPath);
    return { success: true };
  }));

  // Get backup history
  ipcMain.handle('backup:getBackupHistory', createHandler(async () => {
    return [];
  }));

  // Schedule auto backup
  ipcMain.handle('backup:scheduleAutoBackup', createHandler(async (schedule) => {
    console.log('Scheduling auto backup:', schedule);
    return { success: true };
  }));

  // Google Drive handlers
  ipcMain.handle('backup:uploadToGoogleDrive', createHandler(async (backupPath) => {
    console.log('Uploading to Google Drive:', backupPath);
    return { success: true, fileId: 'google-file-id' };
  }));

  ipcMain.handle('backup:listGoogleDriveBackups', createHandler(async () => {
    return [];
  }));

  ipcMain.handle('backup:downloadFromGoogleDrive', createHandler(async (fileId) => {
    console.log('Downloading from Google Drive:', fileId);
    return { success: true, filePath: '/tmp/downloaded-backup.db' };
  }));

  ipcMain.handle('backup:setupGoogleDrive', createHandler(async (credentials) => {
    console.log('Setting up Google Drive with credentials');
    return { success: true };
  }));

  console.log('Backup IPC handlers registered');
}

module.exports = { registerHandlers };