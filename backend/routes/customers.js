const router = require('express').Router();
const db     = require('../config/db');
const { auth } = require('../middleware/auth');

// GET /api/customers
router.get('/', auth, async (req, res) => {
  try {
    const search = req.query.search ? `%${req.query.search}%` : '%';
    const [rows] = await db.query(
      `SELECT * FROM customers WHERE name LIKE ? OR phone LIKE ? OR email LIKE ? ORDER BY name`,
      [search, search, search]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/customers/:id/history
router.get('/:id/history', auth, async (req, res) => {
  try {
    const [sales] = await db.query(
      `SELECT s.sale_id, s.sale_date, s.total_amount, s.payment_method,
              COUNT(si.sale_item_id) AS item_count
       FROM sales s
       LEFT JOIN sales_items si ON s.sale_id = si.sale_id
       WHERE s.customer_id = ?
       GROUP BY s.sale_id ORDER BY s.sale_date DESC`,
      [req.params.id]
    );
    res.json(sales);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/customers
router.post('/', auth, async (req, res) => {
  const { name, phone, email, address } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  try {
    const [result] = await db.query(
      'INSERT INTO customers (name, phone, email, address) VALUES (?, ?, ?, ?)',
      [name, phone, email, address]
    );
    const [rows] = await db.query('SELECT * FROM customers WHERE customer_id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/customers/:id
router.put('/:id', auth, async (req, res) => {
  const { name, phone, email, address } = req.body;
  try {
    await db.query(
      'UPDATE customers SET name=?, phone=?, email=?, address=? WHERE customer_id=?',
      [name, phone, email, address, req.params.id]
    );
    const [rows] = await db.query('SELECT * FROM customers WHERE customer_id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
