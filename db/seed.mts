// Aplica o db/seed.sql no banco da DATABASE_URL (lida do .env.local, se existir).
import { existsSync, readFileSync } from "node:fs";

import pg from "pg";

if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL não está definida.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const { rowCount } = await client.query(
    readFileSync(new URL("./seed.sql", import.meta.url), "utf8"),
  );
  console.log(`Seed aplicado: ${rowCount} categoria(s) nova(s).`);
} finally {
  await client.end();
}
