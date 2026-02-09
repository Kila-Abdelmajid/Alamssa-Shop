// lib/db.ts
import { createPool } from 'mysql2';

const pool = createPool({
  host: process.env.MYSQL_HOST,
  port: Number(process.env.MYSQL_PORT) || 3306,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Version promisifiée
const promisePool = pool.promise();

export const query = async <T = unknown>(sql: string, values?: unknown[]): Promise<T> => {
  try {
    const [rows] = await promisePool.query(sql, values);
    return rows as T;
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
};

export const checkDatabaseConnection = async (): Promise<boolean> => {
  try {
    await query('SELECT 1');
    return true;
  } catch (error) {
    console.error('Connection check failed:', error);
    return false;
  }
};