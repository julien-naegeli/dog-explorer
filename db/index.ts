/**
 * Database connection and configuration
 */

import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { eq, and, or, desc, asc, like, sql } from 'drizzle-orm';
import * as schema from './schema';

import { join } from 'path';

// Database file path - explicitly use SQLite
const dbPath = process.env.SQLITE_DATABASE_URL || join(process.cwd(), 'data', 'breeds.db');

// Lazy database connection
let _db: ReturnType<typeof drizzle> | null = null;
let _sqlite: Database.Database | null = null;

export function getDb() {
  if (!_db) {
    console.log('Opening database at:', dbPath);
    try {
      _sqlite = new Database(dbPath);
      _sqlite.pragma('foreign_keys = ON');
      _db = drizzle(_sqlite, { schema });
      console.log('Database opened successfully');
    } catch (error) {
      console.error('Failed to open database:', error);
      console.log('Current working directory:', process.cwd());
      console.log('Database path:', dbPath);
      throw error;
    }
  }
  return _db;
}

// Export db for convenience
export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(target, prop) {
    return getDb()[prop as keyof ReturnType<typeof drizzle>];
  }
});

// Export schema and types
export * from './schema';

// Export query functions
export { eq, and, or, desc, asc, like, sql };

// Initialize database with tables
export function initializeDatabase() {
  console.log('Initializing database...');
  
  try {
    // Run migrations
    migrate(getDb(), { migrationsFolder: './db/migrations' });
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

// Close database connection
export function closeDatabase() {
  if (_sqlite) {
    _sqlite.close();
    _sqlite = null;
    _db = null;
  }
}

// Health check
export function checkDatabase() {
  try {
    if (!_sqlite) getDb(); // Initialize if needed
    const result = _sqlite!.prepare('SELECT 1').get();
    return !!result;
  } catch {
    return false;
  }
}
