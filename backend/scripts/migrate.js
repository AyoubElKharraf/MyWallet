import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.join(__dirname, "..", "database", "schema.sql");

async function main() {
  const host = process.env.DATABASE_HOST || "127.0.0.1";
  const port = Number(process.env.DATABASE_PORT || 3306);
  const user = process.env.DATABASE_USER || "root";
  const password = process.env.DATABASE_PASSWORD ?? "";
  const database = process.env.DATABASE_NAME || "mywallet";

  const admin = await mysql.createConnection({
    host,
    port,
    user,
    password,
    multipleStatements: true,
  });
  await admin.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await admin.end();

  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    database,
    multipleStatements: true,
  });
  const sql = fs.readFileSync(schemaPath, "utf8");
  await conn.query(sql);
  await conn.end();
  console.log("Schema applied successfully.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
