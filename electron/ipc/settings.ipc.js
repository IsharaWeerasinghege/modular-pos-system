const { createHandler } = require('./index');

function registerHandlers(ipcMain, services) {
  const { database } = services;

  // Get setting
  ipcMain.handle('settings:getSetting', createHandler(async (key) => {
    const setting = database.get('SELECT value, value_type FROM settings WHERE key = ?', [key]);
    if (!setting) return null;

    // Parse value based on type
    switch (setting.value_type) {
      case 'number':
        return parseFloat(setting.value);
      case 'boolean':
        return setting.value === '1' || setting.value === 'true';
      case 'json':
        return JSON.parse(setting.value);
      default:
        return setting.value;
    }
  }));

  // Set setting
  ipcMain.handle('settings:setSetting', createHandler(async (key, value) => {
    const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
    const valueType = typeof value === 'object' ? 'json' : typeof value;

    database.run(
      `INSERT INTO settings (key, value, value_type) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = ?, value_type = ?, updated_at = CURRENT_TIMESTAMP`,
      [key, stringValue, valueType, stringValue, valueType]
    );

    return { success: true };
  }));

  // Get all settings
  ipcMain.handle('settings:getAllSettings', createHandler(async () => {
    const settings = database.all('SELECT key, value, value_type FROM settings');
    const result = {};

    settings.forEach(setting => {
      switch (setting.value_type) {
        case 'number':
          result[setting.key] = parseFloat(setting.value);
          break;
        case 'boolean':
          result[setting.key] = setting.value === '1' || setting.value === 'true';
          break;
        case 'json':
          result[setting.key] = JSON.parse(setting.value);
          break;
        default:
          result[setting.key] = setting.value;
      }
    });

    return result;
  }));

  // Update multiple settings
  ipcMain.handle('settings:updateSettings', createHandler(async (settings) => {
    const transaction = database.transaction(() => {
      Object.entries(settings).forEach(([key, value]) => {
        const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
        const valueType = typeof value === 'object' ? 'json' : typeof value;

        database.run(
          `INSERT INTO settings (key, value, value_type) VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET value = ?, value_type = ?, updated_at = CURRENT_TIMESTAMP`,
          [key, stringValue, valueType, stringValue, valueType]
        );
      });
    });

    transaction();
    return { success: true };
  }));

  // Reset settings
  ipcMain.handle('settings:resetSettings', createHandler(async () => {
    database.run('DELETE FROM settings WHERE is_system = 0');
    return { success: true };
  }));

  // Export settings
  ipcMain.handle('settings:exportSettings', createHandler(async () => {
    const settings = database.all('SELECT key, value, value_type FROM settings WHERE is_system = 0');
    return settings;
  }));

  // Import settings
  ipcMain.handle('settings:importSettings', createHandler(async (settingsData) => {
    const transaction = database.transaction(() => {
      settingsData.forEach(setting => {
        database.run(
          `INSERT INTO settings (key, value, value_type) VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET value = ?, value_type = ?, updated_at = CURRENT_TIMESTAMP`,
          [setting.key, setting.value, setting.value_type, setting.value, setting.value_type]
        );
      });
    });

    transaction();
    return { success: true };
  }));

  console.log('Settings IPC handlers registered');
}

module.exports = { registerHandlers };