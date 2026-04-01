# Modular POS System

A comprehensive, modular Point of Sale system built with Electron and React, designed to serve multiple business types including restaurants, pharmacies, bars, and retail stores.

## 🏗️ Project Overview

This POS system features a modular architecture that allows different business types to use specialized functionality while sharing core features like billing, inventory management, and reporting.

### Core Architecture
- **Frontend**: React 18 + Vite for fast development and performance
- **Desktop Shell**: Electron 28 for cross-platform desktop application
- **Backend Logic**: Node.js via Electron's main process with IPC communication
- **Database**: SQLite with better-sqlite3 (easily upgradable to SQLCipher for encryption)
- **Styling**: TailwindCSS 3 with custom POS color palette
- **State Management**: Zustand 4 for global state
- **Internationalization**: react-i18next with English, Sinhala, and Tamil support

### Business Modules
- **Restaurant**: Table management, kitchen tickets, order tracking
- **Pharmacy**: Prescription management, batch tracking, controlled substances log
- **Bar**: Tab management, happy hour pricing, quick service
- **Retail**: Product variants, promotional pricing, advanced inventory

## 📋 Prerequisites

- **Node.js 20 LTS** or higher
- **Windows 10+** (primary target), macOS, or Linux
- **4GB RAM minimum** (8GB recommended)
- **1GB free disk space**

## 🚀 Installation

1. **Clone and install dependencies**:
   ```bash
   git clone <repository-url>
   cd modular-pos-system
   npm install
   ```

2. **Setup environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Development mode**:
   ```bash
   npm run dev
   ```
   This starts both Vite dev server and Electron simultaneously.

## 🏗️ Building for Production

```bash
# Build the application
npm run build

# The installer will be created in the /build directory
```

### Build Outputs
- **Windows**: NSIS installer (.exe)
- **macOS**: DMG package
- **Linux**: AppImage

## 🔐 License System

The application uses RSA-2048 signature verification for license validation.

### Setting Up License Keys (Production)

1. **Generate RSA key pair**:
   ```bash
   # Generate private key (keep secure!)
   openssl genrsa -out private_key.pem 2048

   # Extract public key (embed in application)
   openssl rsa -in private_key.pem -pubout -out public_key.pem
   ```

2. **Configure public key**:
   - Copy the public key content to `.env` as `LICENSE_PUBLIC_KEY`
   - Remove newlines and format as shown in `.env.example`

3. **License file format**:
   ```json
   {
     "businessName": "Customer Business Name",
     "modules": ["billing", "inventory", "restaurant", "pharmacy"],
     "hardwareFingerprint": "generated-hardware-hash",
     "expiryDate": "2025-12-31",
     "signature": "RSA-signature-of-above-data"
   }
   ```

### Hardware Fingerprinting
The system generates a hardware fingerprint based on:
- CPU model
- Primary MAC address
- Motherboard information (when available)

## 📊 Database

### SQLite to SQLCipher Migration

For production deployments requiring encryption:

1. **Install SQLCipher build**:
   ```bash
   npm uninstall better-sqlite3
   npm install better-sqlite3-sqlcipher
   ```

2. **Update database service**:
   ```javascript
   // In electron/services/database.js
   this.db.pragma("key='your-encryption-key'");
   ```

### Schema Management
- Schema defined in `database/schema.sql`
- Migrations in `database/migrations/`
- Automatic migration runner on startup

## ☁️ Google Drive Integration

### Setup Instructions

1. **Create Google Cloud Project**:
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create new project or select existing
   - Enable Google Drive API

2. **Create OAuth 2.0 Credentials**:
   - Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
   - Application type: "Desktop application"
   - Download JSON configuration

3. **Required OAuth Scopes**:
   ```
   https://www.googleapis.com/auth/drive.file
   ```
   (Only access to files created by the application)

4. **Environment Variables**:
   ```env
   GOOGLE_OAUTH_CLIENT_ID=your_client_id_here
   GOOGLE_OAUTH_CLIENT_SECRET=your_client_secret_here
   ```

### Backup Features
- **Automatic local backups** (AES-256 encrypted)
- **Google Drive sync** for off-site backup
- **Scheduled backups** (hourly/daily/weekly)
- **One-click restore** from backup files

## 🌐 Internationalization

### Adding a New Language

1. **Create language file**:
   ```bash
   cp src/locales/en.json src/locales/fr.json
   # Translate all values in fr.json
   ```

2. **Update i18n configuration**:
   ```javascript
   // In src/shared/utils/i18n.js
   import fr from '../../locales/fr.json';

   const resources = {
     en: { translation: en },
     si: { translation: si },
     ta: { translation: ta },
     fr: { translation: fr }  // Add new language
   };
   ```

3. **Add to language switcher**:
   ```jsx
   // In src/shared/components/TopBar.jsx
   <option value="fr">Français</option>
   ```

## 🖨️ Printing System

### Thermal Printer Support
- **ESC/POS command compatibility**
- **Receipt formatting** with business logo and details
- **Kitchen ticket printing** for restaurant module
- **Multiple printer support** (receipt + kitchen)

### Printer Configuration
1. Connect USB thermal printer
2. Install printer drivers (if required)
3. Configure in Settings → Printer Settings
4. Test print to verify connectivity

## 🏢 Multi-Station Mode

### Primary Station Setup
1. Enable multi-station mode in settings
2. Start as primary station (runs Express server)
3. Configure firewall to allow connections on port 3001

### Secondary Station Setup
1. Set station as secondary
2. Enter primary station IP address
3. Connect to sync data and orders

### Data Synchronization
- **Real-time order sync** between stations
- **Inventory updates** broadcast to all stations
- **Centralized reporting** from primary station

## 📁 Project Structure

```
modular-pos-system/
├── electron/                 # Electron main process
│   ├── main.js              # Application entry point
│   ├── preload.js           # IPC bridge to renderer
│   ├── ipc/                 # IPC handler modules
│   │   ├── auth.ipc.js      # Authentication handlers
│   │   ├── billing.ipc.js   # Billing/invoice handlers
│   │   └── ...              # Other domain handlers
│   └── services/            # Business logic services
│       ├── database.js      # SQLite connection & migrations
│       ├── license.service.js # License validation
│       └── ...              # Other services
│
├── src/                     # React frontend
│   ├── core/               # Core business modules
│   │   ├── billing/        # Invoice and payment screens
│   │   ├── inventory/      # Product and stock management
│   │   ├── customers/      # Customer management
│   │   └── ...             # Other core modules
│   ├── modules/            # Business-specific modules
│   │   ├── restaurant/     # Restaurant-specific features
│   │   ├── pharmacy/       # Pharmacy-specific features
│   │   └── ...             # Other business modules
│   ├── license/            # License validation UI
│   ├── shared/             # Shared components and utilities
│   └── locales/            # Translation files
│
├── database/               # Database schema and migrations
│   ├── schema.sql          # Complete database schema
│   └── migrations/         # Sequential migration files
│
└── assets/                 # Application resources
    ├── icon.png           # Application icon
    └── logo-placeholder.png # Business logo placeholder
```

## 🛠️ Development

### Hot Reload Development
```bash
npm run dev  # Starts both Vite and Electron with hot reload
```

### Debugging
- **Frontend**: Chrome DevTools (opens automatically in dev mode)
- **Main Process**: VS Code debugger or console logs
- **Database**: Built-in SQLite browser or external tools

### Code Style
```bash
npm run lint  # ESLint for code quality
```

## 📊 Performance Considerations

### Database Optimization
- **Indexed columns** for fast queries
- **WAL mode** for concurrent access
- **Query optimization** for large datasets

### Memory Management
- **Lazy loading** of React components
- **Database connection pooling**
- **Image optimization** for product photos

## 🔒 Security Features

### Data Protection
- **License validation** with RSA signatures
- **Hardware fingerprinting** to prevent license sharing
- **Session management** with automatic timeouts
- **Audit logging** for all critical operations

### Best Practices
- **No sensitive data in logs**
- **Encrypted local backups**
- **Secure IPC communication**
- **Input validation** on all forms

## 📈 Deployment

### System Requirements (Recommended)
- **CPU**: Intel i3 or equivalent
- **RAM**: 8GB minimum
- **Storage**: 2GB free space
- **Network**: For cloud backup and updates
- **Thermal Printer**: ESC/POS compatible

### Installation Package
- **Silent install options** for enterprise deployment
- **Desktop shortcuts** automatically created
- **Start menu integration**
- **Uninstaller** with data retention options

## 🆘 Troubleshooting

### Common Issues

1. **Application won't start**:
   - Check Node.js version (20+ required)
   - Verify all dependencies installed: `npm install`
   - Check antivirus blocking the application

2. **Database errors**:
   - Ensure write permissions in user data directory
   - Check disk space availability
   - Verify database file isn't corrupted

3. **Printer not working**:
   - Verify printer drivers installed
   - Check USB connection
   - Test with printer utility software first

4. **License validation fails**:
   - Check system date/time accuracy
   - Verify hardware hasn't changed significantly
   - Contact support for license renewal

### Support
- **Documentation**: Check inline help and tooltips
- **Logs**: Located in app data directory
- **Community**: GitHub issues for bug reports
- **Commercial**: Contact support team for licensed users

## 📝 License

This software is commercial. License required for production use.

### Development License
Free for development and evaluation purposes.

### Commercial License
Required for production deployment. Includes:
- Technical support
- Regular updates
- Multi-station capability
- Premium modules

---

**Built with ❤️ for modern businesses**