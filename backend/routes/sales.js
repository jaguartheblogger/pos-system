const router = require('express').Router();
const db     = require('../config/db');
const { auth } = require('../middleware/auth');

// GET /api/sales  — list with optional filters
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.*, u.full_name AS cashier,
             COALESCE(c.name,'Walk-in') AS customer_name
      FROM sales s
      LEFT JOIN users     u ON s.user_id     = u.user_id
      LEFT JOIN customers c ON s.customer_id = c.customer_id
      ORDER BY s.sale_date DESC
      LIMIT 200
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/sales/:id  — single sale with items
router.get('/:id', auth, async (req, res) => {
  try {
    const [[sale]] = await db.query(`
      SELECT s.*, u.full_name AS cashier, COALESCE(c.name,'Walk-in') AS customer_name
      FROM sales s
      LEFT JOIN users     u ON s.user_id     = u.user_id
      LEFT JOIN customers c ON s.customer_id = c.customer_id
      WHERE s.sale_id = ?`, [req.params.id]);
    if (!sale) return res.status(404).json({ error: 'Sale not found' });

    const [items] = await db.query(`
      SELECT si.*, p.product_name
      FROM sales_items si
      LEFT JOIN products p ON si.product_id = p.product_id
      WHERE si.sale_id = ?`, [req.params.id]);

    res.json({ ...sale, items });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/sales  — create sale (transactional)
router.post('/', auth, async (req, res) => {
  const { customer_id, items, discount, payment_method, amount_paid } = req.body;
  if (!items || !items.length)
    return res.status(400).json({ error: 'No items in sale' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Validate stock
    for (const item of items) {
      const [[prod]] = await conn.query(
        'SELECT quantity FROM products WHERE product_id = ? FOR UPDATE', [item.product_id]
      );
      if (!prod) throw new Error(`Product ${item.product_id} not found`);
      if (prod.quantity < item.quantity)
        throw new Error(`Insufficient stock for product ${item.product_id}`);
    }

    // Calculate total
    let subtotal = 0;
    for (const item of items) subtotal += item.unit_price * item.quantity;
    const disc   = parseFloat(discount) || 0;
    const total  = subtotal - disc;
    const paid   = parseFloat(amount_paid) || total;
    const change = Math.max(0, paid - total);

    // Insert sale
    const [saleResult] = await conn.query(
      `INSERT INTO sales (user_id, customer_id, total_amount, discount, tax, payment_method, amount_paid, change_given)
       VALUES (?, ?, ?, ?, 0, ?, ?, ?)`,
      [req.user.userId, customer_id || null, total, disc, payment_method, paid, change]
    );
    const saleId = saleResult.insertId;

    // Insert items, deduct stock, log inventory
    for (const item of items) {
      const sub = item.unit_price * item.quantity;
      await conn.query(
        `INSERT INTO sales_items (sale_id, product_id, quantity, unit_price, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [saleId, item.product_id, item.quantity, item.unit_price, sub]
      );
      await conn.query(
        'UPDATE products SET quantity = quantity - ? WHERE product_id = ?',
        [item.quantity, item.product_id]
      );
      await conn.query(
        'INSERT INTO inventory_log (product_id, change_qty, reason) VALUES (?, ?, ?)',
        [item.product_id, -item.quantity, `Sale #${saleId}`]
      );
    }

    // Loyalty points (1 pt per GHS 10)
    if (customer_id) {
      const pts = Math.floor(total / 10);
      if (pts > 0)
        await conn.query(
          'UPDATE customers SET loyalty_pts = loyalty_pts + ? WHERE customer_id = ?',
          [pts, customer_id]
        );
    }

    await conn.commit();

    // Return full sale
    const [[newSale]] = await conn.query(`
      SELECT s.*, u.full_name AS cashier, COALESCE(c.name,'Walk-in') AS customer_name
      FROM sales s
      LEFT JOIN users     u ON s.user_id     = u.user_id
      LEFT JOIN customers c ON s.customer_id = c.customer_id
      WHERE s.sale_id = ?`, [saleId]);
    const [newItems] = await conn.query(`
      SELECT si.*, p.product_name FROM sales_items si
      LEFT JOIN products p ON si.product_id = p.product_id
      WHERE si.sale_id = ?`, [saleId]);

    res.status(201).json({ ...newSale, items: newItems });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ error: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
