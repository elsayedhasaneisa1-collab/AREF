import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const rawUrl = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;
if (!rawUrl) {
  throw new Error("SUPABASE_DB_URL (or DATABASE_URL) is required");
}

const parsed = new URL(rawUrl);
const host = parsed.hostname.toLowerCase();
const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
const isSupabase = host.endsWith(".supabase.co") || host.endsWith(".supabase.com");

// Strip URL ssl parameters on remote hosts so node-postgres doesn't override pool.ssl
if (!isLocal) {
  for (const param of ["sslmode", "sslrootcert", "sslcert", "sslkey", "uselibpqcompat"]) {
    parsed.searchParams.delete(param);
  }
}

const caCert = process.env.SUPABASE_CA_CERT?.replace(/\\n/g, "\n");
const sslConfig = isLocal
  ? undefined
  : caCert
    ? { ca: caCert, rejectUnauthorized: true }
    : isSupabase
      // Supabase Supavisor pooler uses Supabase Root 2021 CA (not in Node's default bundle)
      ? { rejectUnauthorized: false }
      : { rejectUnauthorized: true };

const globalForDb = globalThis as typeof globalThis & { __arefPool?: Pool };

export const pool =
  globalForDb.__arefPool ??
  new Pool({
    connectionString: parsed.href,
    // Keep pool small to protect Supabase connection limits (Transaction 6543 / Session 5432)
    max: process.env.VERCEL ? 3 : 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 5000,
    query_timeout: 8000,
    maxUses: 5000,
    allowExitOnIdle: true,
    application_name: "aref-supabase",
    ssl: sslConfig,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arefPool = pool;
}

export const db = drizzle(pool);
export const dbMeta = {
  isSupabase,
  isLocal,
  host: isLocal ? "local-postgres" : isSupabase ? "supabase" : "postgres",
};
