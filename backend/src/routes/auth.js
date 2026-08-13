const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db, addAuditLog } = require('../data/syntheticData');
const { JWT_SECRET } = require('../../config');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

  const user = db.users.find(u => u.username === username || u.email === username);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const valid = bcrypt.compareSync(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
  const { passwordHash: _, ...safeUser } = user;

  addAuditLog(user.id, 'LOGIN', 'User', user.id);
  res.json({ token, user: safeUser, message: 'Login successful' });
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  const { passwordHash: _, ...safeUser } = req.user;
  res.json({ user: safeUser });
});

// GET /api/auth/users (admin only)
router.get('/users', authenticate, (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin only' });
  const users = db.users.map(({ passwordHash: _, ...u }) => u);
  res.json({ users });
});

// POST /api/auth/logout
router.post('/logout', authenticate, (req, res) => {
  addAuditLog(req.user.id, 'LOGOUT', 'User', req.user.id);
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;
