import { Router } from "express";
import crypto from "crypto";
import pool from "../db.js";
import { jwtAuth } from "../middleware/auth.js";

const router = Router();
router.use(jwtAuth);

router.post("/", async (req, res) => {
  const userId = req.user.sub;
  const { fromAccountId, toAccountId, amount: amountRaw, description } = req.body || {};
  const amount = Number(amountRaw);
  if (!fromAccountId || !toAccountId) {
    return res.status(400).json({ error: "fromAccountId and toAccountId are required" });
  }
  if (fromAccountId === toAccountId) {
    return res.status(400).json({ error: "Source and destination must be different" });
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ error: "amount must be a positive number" });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [[fromRow]] = await conn.execute(
      "SELECT id, name, balance FROM accounts WHERE id = ? AND user_id = ? FOR UPDATE",
      [fromAccountId, userId]
    );
    const [[toRow]] = await conn.execute(
      "SELECT id, name, balance FROM accounts WHERE id = ? AND user_id = ? FOR UPDATE",
      [toAccountId, userId]
    );

    if (!fromRow || !toRow) {
      await conn.rollback();
      return res.status(403).json({ error: "Invalid accounts" });
    }
    if (Number(fromRow.balance) < amount) {
      await conn.rollback();
      return res.status(400).json({ error: "Insufficient funds" });
    }

    await conn.execute("UPDATE accounts SET balance = balance - ? WHERE id = ?", [amount, fromAccountId]);
    await conn.execute("UPDATE accounts SET balance = balance + ? WHERE id = ?", [amount, toAccountId]);

    const txnId = crypto.randomUUID();
    const desc = (description && String(description).trim()) || "Transfer between accounts";
    await conn.execute(
      `INSERT INTO transactions (id, from_account_id, to_account_id, from_name, to_name, amount, currency, type, status, description)
       VALUES (?, ?, ?, ?, ?, ?, 'USD', 'transfer', 'completed', ?)`,
      [txnId, fromAccountId, toAccountId, fromRow.name, toRow.name, -amount, desc]
    );

    const [[sumRow]] = await conn.execute(
      "SELECT COALESCE(SUM(balance), 0) AS t FROM accounts WHERE user_id = ?",
      [userId]
    );
    const total = Number(sumRow.t);
    const label = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const [[maxOrd]] = await conn.execute(
      "SELECT COALESCE(MAX(sort_order), -1) AS m FROM balance_snapshots WHERE user_id = ?",
      [userId]
    );
    const nextOrder = Number(maxOrd.m) + 1;
    await conn.execute(
      `INSERT INTO balance_snapshots (id, user_id, label, balance, sort_order) VALUES (?, ?, ?, ?, ?)`,
      [crypto.randomUUID(), userId, label, total, nextOrder]
    );

    const [snapshots] = await conn.execute(
      "SELECT id FROM balance_snapshots WHERE user_id = ? ORDER BY sort_order ASC",
      [userId]
    );
    if (snapshots.length > 7) {
      const toRemove = snapshots.slice(0, snapshots.length - 7);
      for (const s of toRemove) {
        await conn.execute("DELETE FROM balance_snapshots WHERE id = ?", [s.id]);
      }
    }

    await conn.commit();
    return res.status(201).json({ ok: true, transactionId: txnId });
  } catch (e) {
    await conn.rollback();
    console.error(e);
    return res.status(500).json({ error: "Transfer failed" });
  } finally {
    conn.release();
  }
});

export default router;
