import { Pool } from 'pg';

const g = globalThis as typeof globalThis & { _pgPool?: Pool };

export const db = g._pgPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

if (process.env.NODE_ENV !== 'production') g._pgPool = db;
