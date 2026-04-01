const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const isDev = process.env.ELECTRON_ENV === 'development';

const database = require('./services/database');
const licenseService = require('./services/license.service');
const { registerAllHandlers } = require('./ipc/index');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 680,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, '../assets/icon.png'),
    show: false
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

async function initializeApp() {
  try {
    // Initialize database
    await database.initialize();
    console.log('Database initialized');

    // Run migrations
    await database.runMigrations();
    console.log('Database migrations completed');

    // Initialize license service
    licenseService.initialize();
    console.log('License service initialized');

    // Register all IPC handlers
    registerAllHandlers();
    console.log('IPC handlers registered');

    // Create the browser window
    createWindow();

  } catch (error) {
    console.error('Failed to initialize app:', error);
    app.quit();
  }
}

// This method will be called when Electron has finished initialization
app.whenReady().then(() => {
  // Set app user model id for Windows notifications
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.yourcompany.modularpos');
  }

  // Remove menu bar in production
  if (!isDev) {
    Menu.setApplicationMenu(null);
  }

  initializeApp();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Handle certificate errors
app.on('certificate-error', (event, webContents, url, error, certificate, callback) => {
  if (isDev) {
    event.preventDefault();
    callback(true);
  } else {
    callback(false);
  }
});

// Security: Prevent new window creation
app.on('web-contents-created', (event, contents) => {
  contents.on('new-window', (event, navigationUrl) => {
    event.preventDefault();
  });
});

module.exports = { mainWindow };