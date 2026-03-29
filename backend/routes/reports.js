const router = require('express').Router();
const db     = require('../config/db');
const { auth, requireRole } = require('../middleware/auth');

// GET /api/reports/summary
router.get('/summary', auth, async (req, res) => {
  try {
    const [[today]] = await db.query(`
      SELECT COUNT(*) AS count, COALESCE(SUM(total_amount),0) AS revenue
      FROM sales WHERE DATE(sale_date) = CURDATE()`);
    const [[month]] = await db.query(`
      SELECT COALESCE(SUM(total_amount),0) AS revenue
      FROM sales WHERE MONTH(sale_date)=MONTH(NOW()) AND YEAR(sale_date)=YEAR(NOW())`);
    const [[total]] = await db.query(`SELECT COUNT(*) AS count FROM sales`);

    res.json({
      today_count:   today.count,
      today_revenue: today.revenue,
      month_revenue: month.revenue,
      total_transactions: total.count
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/reports/top-products
router.get('/top-products', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.product_name, p.category,
             SUM(si.quantity)  AS qty_sold,
             SUM(si.subtotal)  AS revenue
      FROM sales_items si
      JOIN products p ON si.product_id = p.product_id
      GROUP BY si.product_id
      ORDER BY revenue DESC
      LIMIT 20
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/reports/cashier
router.get('/cashier', auth, requireRole('Admin', 'Manager'), async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT u.full_name, u.role,
             COUNT(s.sale_id)              AS transactions,
             COALESCE(SUM(s.total_amount),0) AS total_revenue,
             COALESCE(AVG(s.total_amount),0) AS avg_sale
      FROM users u
      LEFT JOIN sales s ON u.user_id = s.user_id
      GROUP BY u.user_id
      ORDER BY total_revenue DESC
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/reports/low-stock
router.get('/low-stock', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM products WHERE quantity < 15 ORDER BY quantity ASC'
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
