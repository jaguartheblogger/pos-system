const router = require('express').Router();
const db     = require('../config/db');
const { auth, requireRole } = require('../middleware/auth');

// GET /api/products
router.get('/', auth, async (req, res) => {
  try {
    const search = req.query.search ? `%${req.query.search}%` : '%';
    const [rows] = await db.query(
      `SELECT * FROM products
       WHERE product_name LIKE ? OR category LIKE ? OR barcode LIKE ?
       ORDER BY product_name`,
      [search, search, search]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/products/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products WHERE product_id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Product not found' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/products
router.post('/', auth, requireRole('Admin', 'Manager'), async (req, res) => {
  const { product_name, category, price, quantity, barcode, supplier } = req.body;
  if (!product_name || price == null)
    return res.status(400).json({ error: 'product_name and price are required' });
  try {
    const [result] = await db.query(
      `INSERT INTO products (product_name, category, price, quantity, barcode, supplier)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [product_name, category, price, quantity || 0, barcode || null, supplier]
    );
    const [rows] = await db.query('SELECT * FROM products WHERE product_id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/products/:id
router.put('/:id', auth, requireRole('Admin', 'Manager'), async (req, res) => {
  const { product_name, category, price, quantity, barcode, supplier } = req.body;
  try {
    await db.query(
      `UPDATE products SET product_name=?, category=?, price=?, quantity=?, barcode=?, supplier=?
       WHERE product_id=?`,
      [product_name, category, price, quantity, barcode || null, supplier, req.params.id]
    );
    const [rows] = await db.query('SELECT * FROM products WHERE product_id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/products/:id
router.delete('/:id', auth, requireRole('Admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM products WHERE product_id = ?', [req.params.id]);
    res.json({ message: 'Product deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
