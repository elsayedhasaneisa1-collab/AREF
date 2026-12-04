import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { rootCertificates } from "node:tls";
import { SUPABASE_ROOT_CA } from "./supabase-ca";

const rawUrl = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;
if (!rawUrl) {
  throw new Error("SUPABASE_DB_URL (or DATABASE_URL) is required");
}

const parsed = new URL(rawUrl);
const host = parsed.hostname.toLowerCase();
const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
const isSupabase = host.endsWith(".supabase.co") || host.endsWith(".supabase.com");

// Remove URL TLS parameters on remote hosts so node-postgres cannot override pool.ssl
// (e.g. ?sslmode=no-verify would silently disable certificate verification).
if (!isLocal) {
  for (const param of ["sslmode", "sslrootcert", "sslcert", "sslkey", "uselibpqcompat"]) {
    parsed.searchParams.delete(param);
  }
}

// Remote connections are always encrypted AND verified:
// pinned Supabase Root CA + Node's system roots, strict hostname check.
const sslConfig = isLocal
  ? undefined
  : { ca: [SUPABASE_ROOT_CA, ...rootCertificates], rejectUnauthorized: true };

const globalForDb = globalThis as typeof globalThis & { __arefPool?: Pool };

export const pool =
  globalForDb.__arefPool ??
  new Pool({
    connectionString: parsed.href,
    // Small pool protects Supabase connection limits (Transaction 6543 / Session 5432)
    max: process.env.VERCEL ? 3 : 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 5000,
    query_timeout: 8000,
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
