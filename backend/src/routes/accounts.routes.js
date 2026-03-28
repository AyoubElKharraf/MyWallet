import { Router } from "express";
import pool from "../db.js";
import { jwtAuth } from "../middleware/auth.js";

const router = Router();
router.use(jwtAuth);

router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, user_id AS userId, name, type, balance, currency, account_number AS accountNumber,
              DATE_FORMAT(created_at, '%Y-%m-%d') AS createdAt
       FROM accounts WHERE user_id = ? ORDER BY created_at`,
      [req.user.sub]
    );
    const mapped = rows.map((r) => ({
      ...r,
      balance: Number(r.balance),
    }));
    res.json({ accounts: mapped });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to load accounts" });
  }
});

export default router;
