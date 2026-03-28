import { Router } from "express";
import pool from "../db.js";
import { jwtAuth } from "../middleware/auth.js";

const router = Router();
router.use(jwtAuth);

router.get("/", async (req, res) => {
  const userId = req.user.sub;
  try {
    const [accounts] = await pool.execute(
      `SELECT id, user_id AS userId, name, type, balance, currency, account_number AS accountNumber,
              DATE_FORMAT(created_at, '%Y-%m-%d') AS createdAt
       FROM accounts WHERE user_id = ? ORDER BY created_at`,
      [userId]
    );

    const [recentRows] = await pool.execute(
      `SELECT t.id,
              t.from_account_id AS fromAccountId,
              t.to_account_id AS toAccountId,
              t.from_name AS fromName,
              t.to_name AS toName,
              t.amount,
              t.currency,
              t.type,
              t.status,
              t.description,
              t.created_at AS createdAt
       FROM transactions t
       LEFT JOIN accounts fa ON fa.id = t.from_account_id
       LEFT JOIN accounts ta ON ta.id = t.to_account_id
       WHERE fa.user_id = ? OR ta.user_id = ?
       ORDER BY t.created_at DESC
       LIMIT 5`,
      [userId, userId]
    );

    const [snapRows] = await pool.execute(
      `SELECT label AS date, balance FROM balance_snapshots WHERE user_id = ? ORDER BY sort_order ASC`,
      [userId]
    );

    const totalBalance = accounts.reduce((s, a) => s + Number(a.balance), 0);

    res.json({
      accounts: accounts.map((a) => ({ ...a, balance: Number(a.balance) })),
      recentTransactions: recentRows.map((r) => ({
        ...r,
        amount: Number(r.amount),
        createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
      })),
      balanceHistory: snapRows.map((s) => ({ date: s.date, balance: Number(s.balance) })),
      totalBalance,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to load dashboard" });
  }
});

export default router;
