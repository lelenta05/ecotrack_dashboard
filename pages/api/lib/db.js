// lib/db.js
import { Pool } from "pg";

const isLocal = process.env.NODE_ENV === 'development';

const cleanEnv = (value) => value?.trim();

const hasDiscreteDbConfig = [
  'DB_HOST',
  'DB_PORT',
  'DB_USER',
  'DB_PASSWORD',
  'DB_NAME',
].some((key) => cleanEnv(process.env[key]));

const dbConfig = hasDiscreteDbConfig
  ? {
      host: cleanEnv(process.env.DB_HOST) || 'localhost',
      port: Number(cleanEnv(process.env.DB_PORT) || 5432),
      user: cleanEnv(process.env.DB_USER),
      password: cleanEnv(process.env.DB_PASSWORD),
      database: cleanEnv(process.env.DB_NAME),
    }
  : {
      connectionString: cleanEnv(process.env.DATABASE_URL),
    };

const configuredHost = hasDiscreteDbConfig
  ? dbConfig.host
  : dbConfig.connectionString;
const usesLocalDatabase = configuredHost?.includes('localhost')
  || configuredHost?.includes('127.0.0.1');
const ssl = usesLocalDatabase ? false : { rejectUnauthorized: false };

const pool = new Pool({
  ...dbConfig,
  ssl: isLocal ? false : ssl,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});



export default pool;
