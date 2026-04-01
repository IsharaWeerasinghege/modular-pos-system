module.exports = {
  appId: 'com.yourcompany.modularpos',
  productName: 'Modular POS System',
  directories: {
    buildResources: 'assets',
    output: 'build'
  },
  files: [
    'dist/**/*',
    'electron/**/*',
    'database/**/*',
    'node_modules/**/*',
    'package.json'
  ],
  extraResources: [
    {
      from: 'license/',
      to: 'license/',
      filter: ['**/*.lic']
    }
  ],
  win: {
    target: 'nsis',
    icon: 'assets/icon.png',
    requestedExecutionLevel: 'asInvoker'
  },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    installerIcon: 'assets/icon.png',
    uninstallerIcon: 'assets/icon.png',
    createDesktopShortcut: true,
    createStartMenuShortcut: true
  },
  mac: {
    target: 'dmg',
    icon: 'assets/icon.png',
    category: 'public.app-category.business'
  },
  linux: {
    target: 'AppImage',
    icon: 'assets/icon.png',
    category: 'Office'
  },
  publish: {
    provider: 'github',
    owner: 'yourusername',
    repo: 'modular-pos-system'
  }
};