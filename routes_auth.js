import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from './db.sql.js';

export const authRouter = express.Router();

function signToken(user) {
  const secret = process.env.JWT_SECRET || 'dev_secret';
  return jwt.sign({ uid: user.id, role: user.role }, secret, { expiresIn: '7d' });
}

authRouter.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username/password required' });
  const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
  const user = rows[0];
  if (!user) return res.status(401).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, user.pass_hash);
  if (!ok) return res.status(401).json({ error: 'invalid credentials' });
  const token = signToken(user);
  return res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
});

// Simple register (owner can create staff/admin)
authRouter.post('/register', async (req, res) => {
  const { username, password, role = 'staff' } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username/password required' });
  const hash = await bcrypt.hash(password, 10);
  try {
    const [result] = await pool.query('INSERT INTO users (username, role, pass_hash) VALUES (?, ?, ?)', [username, role, hash]);
    res.json({ id: result.insertId, username, role });
  } catch (e) {
    if (e && e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'username exists' });
    throw e;
  }
});
