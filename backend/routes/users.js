const router  = require('express').Router();
const bcrypt  = require('bcryptjs');
const db      = require('../config/db');
const { auth, requireRole } = require('../middleware/auth');

// GET /api/users
router.get('/', auth, requireRole('Admin', 'Manager'), async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT user_id, username, full_name, role, created_at FROM users ORDER BY user_id'
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/users
router.post('/', auth, requireRole('Admin', 'Manager'), async (req, res) => {
  const { username, password, role, full_name } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  try {
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)',
      [username, hashed, role || 'Cashier', full_name]
    );
    res.status(201).json({ user_id: result.insertId, username, role, full_name });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ error: 'Username already exists' });
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/users/:id
router.put('/:id', auth, requireRole('Admin', 'Manager'), async (req, res) => {
  const { username, full_name, role, password } = req.body;
  try {
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      await db.query(
        'UPDATE users SET username=?, full_name=?, role=?, password=? WHERE user_id=?',
        [username, full_name, role, hashed, req.params.id]
      );
    } else {
      await db.query(
        'UPDATE users SET username=?, full_name=?, role=? WHERE user_id=?',
        [username, full_name, role, req.params.id]
      );
    }
    res.json({ message: 'User updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/users/:id
router.delete('/:id', auth, requireRole('Admin'), async (req, res) => {
  if (parseInt(req.params.id) === req.user.userId)
    return res.status(400).json({ error: 'Cannot delete yourself' });
  try {
    await db.query('DELETE FROM users WHERE user_id = ?', [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
