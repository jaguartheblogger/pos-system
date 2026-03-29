require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app = express();

// ── Middleware ──────────────────────────────
app.use(cors());
app.use(express.json());

// ── API Routes ─────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/products',  require('./routes/products'));
app.use('/api/sales',     require('./routes/sales'));
app.use('/api/customers', require('./routes/customers'));
app.use('/api/inventory', require('./routes/inventory'));
app.use('/api/reports',   require('./routes/reports'));
app.use('/api/users',     require('./routes/users'));

// ── Serve Frontend ─────────────────────────
app.use(express.static(path.join(__dirname, '../frontend')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ── Start ──────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🛒  POS Server running at http://localhost:${PORT}`);
  console.log(`📦  API available at http://localhost:${PORT}/api`);
  console.log(`\nDefault login: admin / admin123\n`);
});
