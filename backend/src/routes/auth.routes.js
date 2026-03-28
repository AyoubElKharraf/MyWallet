import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import pool from "../db.js";
import { jwtAuth } from "../middleware/auth.js";

const router = Router();

function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

router.post("/register", async (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !password || !name) {
    return res.status(400).json({ error: "email, password, and name are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }
  const conn = await pool.getConnection();
  try {
    const [existing] = await conn.execute("SELECT id FROM users WHERE email = ?", [email.trim().toLowerCase()]);
    if (existing.length) {
      return res.status(409).json({ error: "Email already registered" });
    }
    const userId = crypto.randomUUID();
    const hash = await bcrypt.hash(password, 10);
    await conn.execute(
      "INSERT INTO users (id, email, name, password_hash) VALUES (?, ?, ?, ?)",
      [userId, email.trim().toLowerCase(), name.trim(), hash]
    );
    const today = new Date().toISOString().slice(0, 10);
    const accounts = [
      [crypto.randomUUID(), userId, "Primary Checking", "checking", 1000.0, "USD", "****" + String(Math.floor(1000 + Math.random() * 9000)), today],
      [crypto.randomUUID(), userId, "Savings", "savings", 500.0, "USD", "****" + String(Math.floor(1000 + Math.random() * 9000)), today],
      [crypto.randomUUID(), userId, "Investment", "investment", 0.0, "USD", "****" + String(Math.floor(1000 + Math.random() * 9000)), today],
    ];
    for (const a of accounts) {
      await conn.execute(
        `INSERT INTO accounts (id, user_id, name, type, balance, currency, account_number, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        a
      );
    }
    const [totalRow] = await conn.execute(
      "SELECT COALESCE(SUM(balance), 0) AS t FROM accounts WHERE user_id = ?",
      [userId]
    );
    const total = Number(totalRow[0].t);
    const labels = ["W1", "W2", "W3", "W4", "W5", "W6", "Now"];
    for (let i = 0; i < 7; i++) {
      await conn.execute(
        `INSERT INTO balance_snapshots (id, user_id, label, balance, sort_order) VALUES (?, ?, ?, ?, ?)`,
        [crypto.randomUUID(), userId, labels[i], total * (0.7 + i * 0.05), i]
      );
    }
    const token = signToken({ id: userId, email: email.trim().toLowerCase() });
    const [users] = await conn.execute("SELECT id, email, name FROM users WHERE id = ?", [userId]);
    return res.status(201).json({ token, user: users[0] });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Registration failed" });
  } finally {
    conn.release();
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "email and password are required" });
  }
  try {
    const [rows] = await pool.execute("SELECT id, email, name, password_hash FROM users WHERE email = ?", [
      email.trim().toLowerCase(),
    ]);
    if (!rows.length) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    const token = signToken({ id: user.id, email: user.email });
    return res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Login failed" });
  }
});

router.get("/me", jwtAuth, async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT id, email, name FROM users WHERE id = ?", [req.user.sub]);
    if (!rows.length) {
      return res.status(404).json({ error: "User not found" });
    }
    return res.json({ user: rows[0] });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Failed to load user" });
  }
});

router.patch("/profile", jwtAuth, async (req, res) => {
  const userId = req.user.sub;
  const { name, email } = req.body || {};
  if (name === undefined && email === undefined) {
    return res.status(400).json({ error: "Provide name and/or email" });
  }
  if (name !== undefined && (typeof name !== "string" || !name.trim())) {
    return res.status(400).json({ error: "Invalid name" });
  }
  try {
    const cols = [];
    const vals = [];
    if (name !== undefined) {
      cols.push("name = ?");
      vals.push(name.trim());
    }
    if (email !== undefined) {
      if (typeof email !== "string" || !email.includes("@")) {
        return res.status(400).json({ error: "Invalid email" });
      }
      const normalized = email.trim().toLowerCase();
      const [dup] = await pool.execute("SELECT id FROM users WHERE email = ? AND id <> ?", [normalized, userId]);
      if (dup.length) {
        return res.status(409).json({ error: "Email already in use" });
      }
      cols.push("email = ?");
      vals.push(normalized);
    }
    vals.push(userId);
    await pool.execute(`UPDATE users SET ${cols.join(", ")} WHERE id = ?`, vals);
    const [rows] = await pool.execute("SELECT id, email, name FROM users WHERE id = ?", [userId]);
    const user = rows[0];
    const token = signToken({ id: user.id, email: user.email });
    return res.json({ user, token });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Update failed" });
  }
});

router.patch("/password", jwtAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: "currentPassword and newPassword are required" });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: "New password must be at least 6 characters" });
  }
  try {
    const [rows] = await pool.execute("SELECT password_hash FROM users WHERE id = ?", [req.user.sub]);
    if (!rows.length) {
      return res.status(404).json({ error: "User not found" });
    }
    const ok = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!ok) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }
    const hash = await bcrypt.hash(newPassword, 10);
    await pool.execute("UPDATE users SET password_hash = ? WHERE id = ?", [hash, req.user.sub]);
    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Password update failed" });
  }
});

export default router;
