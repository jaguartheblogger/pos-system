const router = require('express').Router();
const db     = require('../config/db');
const { auth, requireRole } = require('../middleware/auth');

// GET /api/inventory/log
router.get('/log', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT l.*, p.product_name
      FROM inventory_log l
      LEFT JOIN products p ON l.product_id = p.product_id
      ORDER BY l.logged_at DESC LIMIT 300
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/inventory/adjust
router.post('/adjust', auth, requireRole('Admin', 'Manager'), async (req, res) => {
  const { product_id, change_qty, reason } = req.body;
  if (!product_id || change_qty == null)
    return res.status(400).json({ error: 'product_id and change_qty are required' });
  try {
    await db.query(
      'UPDATE products SET quantity = GREATEST(0, quantity + ?) WHERE product_id = ?',
      [change_qty, product_id]
    );
    await db.query(
      'INSERT INTO inventory_log (product_id, change_qty, reason) VALUES (?, ?, ?)',
      [product_id, change_qty, reason || 'Manual adjustment']
    );
    const [[prod]] = await db.query('SELECT * FROM products WHERE product_id = ?', [product_id]);
    res.json(prod);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
