import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';
import fs from 'fs';
import logger from '../utils/logger';
import { SQL_SCHEMA } from './schema';

let db: Database | null = null;

/**
 * Initialize database connection and schema
 */
export async function initializeDatabase(): Promise<Database> {
  if (db) {
    return db;
  }

  const dbPath = process.env.DATABASE_PATH || './data/servers.db';
  const dbDir = path.dirname(dbPath);

  // Create directory if it doesn't exist
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });

    // Enable foreign keys
    await db.exec('PRAGMA foreign_keys = ON;');

    // Initialize schema
    await db.exec(SQL_SCHEMA);

    logger.info('Database initialized successfully', { path: dbPath });
    return db;
  } catch (error) {
    logger.error('Failed to initialize database', { error, path: dbPath });
    throw error;
  }
}

/**
 * Get database instance
 */
export function getDatabase(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
}

/**
 * Close database connection
 */
export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.close();
    db = null;
    logger.info('Database connection closed');
  }
}

/**
 * Execute a query with parameters
 */
export async function query<T>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  const database = getDatabase();
  try {
    return await database.all<T>(sql, params);
  } catch (error) {
    logger.error('Database query failed', { sql, params, error });
    throw error;
  }
}

/**
 * Execute a single row query
 */
export async function queryOne<T>(
  sql: string,
  params: unknown[] = []
): Promise<T | undefined> {
  const database = getDatabase();
  try {
    return await database.get<T>(sql, params);
  } catch (error) {
    logger.error('Database query failed', { sql, params, error });
    throw error;
  }
}

/**
 * Execute an insert/update/delete query
 */
export async function execute(
  sql: string,
  params: unknown[] = []
): Promise<{ changes: number; lastID: number }> {
  const database = getDatabase();
  try {
    const result = await database.run(sql, params);
    return {
      changes: result.changes ?? 0,
      lastID: result.lastID ?? 0,
    };
  } catch (error) {
    logger.error('Database execute failed', { sql, params, error });
    throw error;
  }
}

/**
 * Transaction wrapper
 */
export async function transaction<T>(
  fn: (db: Database) => Promise<T>
): Promise<T> {
  const database = getDatabase();
  try {
    await database.exec('BEGIN TRANSACTION;');
    const result = await fn(database);
    await database.exec('COMMIT;');
    return result;
  } catch (error) {
    await database.exec('ROLLBACK;');
    logger.error('Transaction failed and rolled back', { error });
    throw error;
  }
}
