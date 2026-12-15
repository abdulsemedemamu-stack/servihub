import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pool } from "./lib/db";

async function main() {
  const schemaPath = resolve(process.cwd(), "sql", "schema.sql");
  const schema = readFileSync(schemaPath, "utf8");
  await pool.query(schema);
  console.log("ServiHub database schema and additive release migrations applied.");
}

main().catch((error) => {
  console.error("Database migration failed:", error);
  process.exitCode = 1;
}).finally(async () => {
  await pool.end();
});
