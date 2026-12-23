import fs from "node:fs";
import path from "node:path";

const g = globalThis;

export function usingExternalDb() {
  return Boolean(process.env.DATABASE_URL);
}

async function initPglite() {
  const { PGlite } = await import("@electric-sql/pglite");
  const dataDir = path.join(process.cwd(), ".pglite");
  fs.mkdirSync(dataDir, { recursive: true });
  const pglite = new PGlite(dataDir);
  await pglite.waitReady;
  const schema = fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8");
  const seed = fs.readFileSync(path.join(process.cwd(), "db", "seed.sql"), "utf8");
  await pglite.exec(schema);
  await pglite.exec(seed);
  return pglite;
}

/**
 * Returns a query interface.
 * - If DATABASE_URL is set, uses a real PostgreSQL server via `pg` (Pool).
 * - Otherwise uses an embedded PostgreSQL engine (PGlite) persisted in .pglite/
 *   so the project runs fully locally with real PostgreSQL SQL.
 */
export async function getDb() {
  if (usingExternalDb()) {
    if (!g.__inficorePgPool) {
      const { Pool } = await import("pg");
      const useSsl = process.env.PGSSL === "true";
      g.__inficorePgPool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      });
    }
    return {
      kind: "postgres",
      query: (text, params) => g.__inficorePgPool.query(text, params),
    };
  }

  if (!g.__inficorePglitePromise) {
    g.__inficorePglitePromise = initPglite();
  }
  const pglite = await g.__inficorePglitePromise;
  return {
    kind: "pglite",
    query: (text, params) => pglite.query(text, params),
  };
}
