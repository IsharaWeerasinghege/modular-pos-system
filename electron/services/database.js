const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { app } = require('electron');

class DatabaseService {
  constructor() {
    this.db = null;
    this.dbPath = null;
  }

  async initialize() {
    try {
      // Get database path in user data directory
      const userDataPath = app.getPath('userData');
      this.dbPath = path.join(userDataPath, 'pos_database.db');

      // Ensure the directory exists
      const dbDir = path.dirname(this.dbPath);
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
      }

      // Initialize database connection
      this.db = new Database(this.dbPath, { verbose: console.log });

      // Enable WAL mode for better performance
      this.db.pragma('journal_mode = WAL');
      this.db.pragma('synchronous = NORMAL');
      this.db.pragma('cache_size = 10000');
      this.db.pragma('temp_store = MEMORY');

      // Enable foreign key constraints
      this.db.pragma('foreign_keys = ON');

      console.log('Database initialized at:', this.dbPath);
      return this.db;
    } catch (error) {
      console.error('Database initialization failed:', error);
      throw error;
    }
  }

  async runMigrations() {
    try {
      // Create migrations table if it doesn't exist
      this.db.exec(`
        CREATE TABLE IF NOT EXISTS migrations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          filename TEXT UNIQUE NOT NULL,
          executed_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Get the migrations directory path
      const migrationsPath = path.join(__dirname, '../../database/migrations');

      if (!fs.existsSync(migrationsPath)) {
        console.log('Migrations directory not found, creating schema from schema.sql');
        return this.runInitialSchema();
      }

      // Read all migration files
      const migrationFiles = fs.readdirSync(migrationsPath)
        .filter(file => file.endsWith('.sql'))
        .sort();

      // Get already executed migrations
      const executedMigrations = this.db.prepare('SELECT filename FROM migrations').all()
        .map(row => row.filename);

      // Execute pending migrations
      for (const filename of migrationFiles) {
        if (!executedMigrations.includes(filename)) {
          console.log(`Executing migration: ${filename}`);

          const migrationPath = path.join(migrationsPath, filename);
          const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

          // Execute migration in transaction
          const transaction = this.db.transaction(() => {
            this.db.exec(migrationSQL);
            this.db.prepare('INSERT INTO migrations (filename) VALUES (?)').run(filename);
          });

          transaction();
          console.log(`Migration ${filename} executed successfully`);
        }
      }

      console.log('All migrations completed');
    } catch (error) {
      console.error('Migration failed:', error);
      throw error;
    }
  }

  runInitialSchema() {
    try {
      const schemaPath = path.join(__dirname, '../../database/schema.sql');

      if (fs.existsSync(schemaPath)) {
        const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
        this.db.exec(schemaSQL);
        console.log('Initial schema created successfully');
      } else {
        console.warn('Schema file not found, database will be empty');
      }
    } catch (error) {
      console.error('Schema creation failed:', error);
      throw error;
    }
  }

  // Helper methods for common database operations
  get(sql, params = []) {
    try {
      const stmt = this.db.prepare(sql);
      return stmt.get(params);
    } catch (error) {
      console.error('Database GET error:', error);
      throw error;
    }
  }

  all(sql, params = []) {
    try {
      const stmt = this.db.prepare(sql);
      return stmt.all(params);
    } catch (error) {
      console.error('Database ALL error:', error);
      throw error;
    }
  }

  run(sql, params = []) {
    try {
      const stmt = this.db.prepare(sql);
      return stmt.run(params);
    } catch (error) {
      console.error('Database RUN error:', error);
      throw error;
    }
  }

  // Transaction helper
  transaction(fn) {
    try {
      return this.db.transaction(fn);
    } catch (error) {
      console.error('Database TRANSACTION error:', error);
      throw error;
    }
  }

  // Prepared statement cache for better performance
  prepare(sql) {
    try {
      return this.db.prepare(sql);
    } catch (error) {
      console.error('Database PREPARE error:', error);
      throw error;
    }
  }

  // Close database connection
  close() {
    if (this.db) {
      this.db.close();
      this.db = null;
      console.log('Database connection closed');
    }
  }

  // Backup database
  async backup(backupPath) {
    try {
      if (!this.db) {
        throw new Error('Database not initialized');
      }

      const backupDb = new Database(backupPath);
      await this.db.backup(backupDb);
      backupDb.close();

      console.log(`Database backed up to: ${backupPath}`);
      return backupPath;
    } catch (error) {
      console.error('Database backup failed:', error);
      throw error;
    }
  }

  // Restore database from backup
  async restore(backupPath) {
    try {
      if (!fs.existsSync(backupPath)) {
        throw new Error('Backup file not found');
      }

      // Close current connection
      this.close();

      // Copy backup file to database location
      fs.copyFileSync(backupPath, this.dbPath);

      // Reinitialize database
      await this.initialize();

      console.log(`Database restored from: ${backupPath}`);
    } catch (error) {
      console.error('Database restore failed:', error);
      throw error;
    }
  }

  // Get database info
  getInfo() {
    if (!this.db) {
      return null;
    }

    return {
      path: this.dbPath,
      size: fs.statSync(this.dbPath).size,
      lastModified: fs.statSync(this.dbPath).mtime,
      walMode: this.db.pragma('journal_mode', { simple: true }),
      foreignKeys: this.db.pragma('foreign_keys', { simple: true }),
      userVersion: this.db.pragma('user_version', { simple: true })
    };
  }

  // Vacuum database to reclaim space
  vacuum() {
    try {
      this.db.exec('VACUUM');
      console.log('Database vacuumed successfully');
    } catch (error) {
      console.error('Database vacuum failed:', error);
      throw error;
    }
  }

  // Analyze database for better query planning
  analyze() {
    try {
      this.db.exec('ANALYZE');
      console.log('Database analyzed successfully');
    } catch (error) {
      console.error('Database analyze failed:', error);
      throw error;
    }
  }
}

// Create singleton instance
const databaseService = new DatabaseService();

module.exports = databaseService;