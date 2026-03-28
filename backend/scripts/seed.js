import bcrypt from "bcryptjs";
import crypto from "crypto";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const DEMO_EMAIL = "alex@example.com";
const DEMO_PASSWORD = "password";

const USER_ID = "11111111-1111-1111-1111-111111111111";
const ACC1 = "22222222-2222-2222-2222-222222222222";
const ACC2 = "33333333-3333-3333-3333-333333333333";
const ACC3 = "44444444-4444-4444-4444-444444444444";

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DATABASE_HOST || "127.0.0.1",
    port: Number(process.env.DATABASE_PORT || 3306),
    user: process.env.DATABASE_USER || "root",
    password: process.env.DATABASE_PASSWORD ?? "",
    database: process.env.DATABASE_NAME || "mywallet",
    multipleStatements: true,
  });

  const [existing] = await conn.execute("SELECT id FROM users WHERE email = ?", [DEMO_EMAIL]);
  if (existing.length) {
    console.log("Demo user already exists. Skipping seed.");
    await conn.end();
    return;
  }

  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
  await conn.execute(
    "INSERT INTO users (id, email, name, password_hash) VALUES (?, ?, ?, ?)",
    [USER_ID, DEMO_EMAIL, "Alex Morgan", hash]
  );

  await conn.execute(
    `INSERT INTO accounts (id, user_id, name, type, balance, currency, account_number, created_at) VALUES
     (?, ?, 'Primary Checking', 'checking', 12847.53, 'USD', '****4291', '2024-01-15'),
     (?, ?, 'High-Yield Savings', 'savings', 54320.00, 'USD', '****8834', '2024-02-20'),
     (?, ?, 'Growth Portfolio', 'investment', 128750.42, 'USD', '****6612', '2024-03-10')`,
    [ACC1, USER_ID, ACC2, USER_ID, ACC3, USER_ID]
  );

  const txns = [
    [crypto.randomUUID(), ACC1, null, "Primary Checking", "Netflix Inc.", -15.99, "withdrawal", "completed", "Monthly subscription", "2026-03-28 10:30:00"],
    [crypto.randomUUID(), null, ACC1, "Employer Corp", "Primary Checking", 4500.0, "deposit", "completed", "Salary deposit", "2026-03-27 09:00:00"],
    [crypto.randomUUID(), ACC1, ACC2, "Primary Checking", "High-Yield Savings", -1000.0, "transfer", "completed", "Monthly savings transfer", "2026-03-26 14:15:00"],
    [crypto.randomUUID(), ACC1, null, "Primary Checking", "Whole Foods", -87.42, "withdrawal", "completed", "Groceries", "2026-03-25 18:20:00"],
    [crypto.randomUUID(), ACC1, null, "Primary Checking", "Electric Co.", -142.0, "withdrawal", "pending", "Utility bill", "2026-03-25 12:00:00"],
    [crypto.randomUUID(), null, ACC1, "Jane Smith", "Primary Checking", 250.0, "deposit", "completed", "Rent split", "2026-03-24 16:30:00"],
    [crypto.randomUUID(), ACC1, null, "Primary Checking", "Amazon", -64.99, "withdrawal", "completed", "Online purchase", "2026-03-23 11:45:00"],
    [crypto.randomUUID(), ACC2, ACC3, "High-Yield Savings", "Growth Portfolio", -5000.0, "transfer", "completed", "Investment contribution", "2026-03-22 08:00:00"],
  ];

  for (const t of txns) {
    await conn.execute(
      `INSERT INTO transactions (id, from_account_id, to_account_id, from_name, to_name, amount, currency, type, status, description, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'USD', ?, ?, ?, ?)`,
      t
    );
  }

  const snaps = [
    ["Mar 1", 8500, 0],
    ["Mar 5", 9200, 1],
    ["Mar 10", 11800, 2],
    ["Mar 15", 10400, 3],
    ["Mar 20", 13200, 4],
    ["Mar 25", 12100, 5],
    ["Mar 28", 12847, 6],
  ];
  for (const [label, bal, ord] of snaps) {
    await conn.execute(
      `INSERT INTO balance_snapshots (id, user_id, label, balance, sort_order) VALUES (?, ?, ?, ?, ?)`,
      [crypto.randomUUID(), USER_ID, label, bal, ord]
    );
  }

  await conn.end();
  console.log(`Seeded demo user: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
