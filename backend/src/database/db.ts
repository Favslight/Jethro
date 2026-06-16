import { Pool, types } from 'pg';
import { env } from '../config/env';

// Keep PostgreSQL DATE columns as calendar-only strings. Converting them to JS
// Date objects can shift the displayed day when server/browser timezones differ.
types.setTypeParser(1082, (value) => value);

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

pool.on('error', (err) => {
  console.error('Unexpected database client error in connection pool', err);
});

export const query = async (text: string, params?: any[]) => {
  try {
    return await pool.query(text, params);
  } catch (error) {
    console.error('Database query failed:', { text, error });
    throw error;
  }
};

export const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('Successfully connected to Supabase PostgreSQL database.');
    client.release();
  } catch (error) {
    console.error('Database connection failed. Verify DATABASE_URL in .env file.', error);
    throw error;
  }
};
