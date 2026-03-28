import { Router } from "express";
import pool from "../db.js";
import { jwtAuth } from "../middleware/auth.js";

const router = Router();
router.use(jwtAuth);

router.get("/", async (req, res) => {
  const userId = req.user.sub;
  const from = typeof req.query.from === "string" ? req.query.from.trim() : "";
  const to = typeof req.query.to === "string" ? req.query.to.trim() : "";

  const params = [userId, userId];
  let dateFilter = "";
  if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) {
    dateFilter += " AND DATE(t.created_at) >= ?";
    params.push(from);
  }
  if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
    dateFilter += " AND DATE(t.created_at) <= ?";
    params.push(to);
  }

  try {
    const [rows] = await pool.execute(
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
       WHERE (fa.user_id = ? OR ta.user_id = ?)${dateFilter}
       ORDER BY t.created_at DESC`,
      params
    );
    const transactions = rows.map((r) => ({
      ...r,
      amount: Number(r.amount),
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    }));
    res.json({ transactions });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to load transactions" });
  }
});

export default router;
