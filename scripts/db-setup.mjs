import fs from "node:fs";
import path from "node:path";

const schema = fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8");
const seed = fs.readFileSync(path.join(process.cwd(), "db", "seed.sql"), "utf8");

async function main() {
  if (process.env.DATABASE_URL) {
    const { Pool } = await import("pg");
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSL === "true" ? { rejectUnauthorized: false } : undefined,
    });
    await pool.query(schema);
    await pool.query(seed);
    const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM projects");
    await pool.end();
    console.log(`PostgreSQL ready at DATABASE_URL — ${rows[0].count} projects seeded.`);
    return;
  }

  const { PGlite } = await import("@electric-sql/pglite");
  const dataDir = path.join(process.cwd(), ".pglite");
  fs.mkdirSync(dataDir, { recursive: true });
  const pglite = new PGlite(dataDir);
  await pglite.waitReady;
  await pglite.exec(schema);
  await pglite.exec(seed);
  const result = await pglite.query("SELECT COUNT(*)::int AS count FROM projects");
  await pglite.close();
  console.log(
    `Local PostgreSQL (PGlite) ready at .pglite/ — ${result.rows[0].count} projects seeded.`
  );
}

main().catch((err) => {
  console.error("Database setup failed:", err);
  process.exit(1);
});
