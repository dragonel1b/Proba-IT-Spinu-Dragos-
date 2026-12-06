import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { signToken } from '../middleware/auth.js';

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user.id,
    username: user.username,
    full_name: user.full_name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    subscribers: user.subscribers,
    avatar_url: user.avatar_url,
    created_at: user.created_at,
  };
}

export function handleRegister(req, res) {
  const fullName = (req.body.fullName || req.body.full_name || req.body.name || '').trim();
  const username = (req.body.username || fullName.replace(/\s+/g, '') || 'InfluencerIT').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const phone = (req.body.telephone || req.body.phone || '').trim();
  const password = req.body.password || req.body.parola || '';
  const confirmPassword = req.body.confirmPassword;

  if (!fullName || !email || !password) {
    return res.status(400).json({ error: 'Full name, email, and password are required' });
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare(
      `INSERT INTO users (username, full_name, email, phone, password_hash, role)
       VALUES (?, ?, ?, ?, ?, 'user')`
    )
    .run(username, fullName, email, phone, passwordHash);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  const token = signToken(user);

  return res.status(201).json({
    message: 'User registered successfully',
    token,
    user: sanitizeUser(user),
  });
}

router.post('/register', handleRegister);

router.post('/login', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || req.body.parola || '';

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !user.password_hash || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = signToken(user);
  return res.json({
    message: 'Login successful',
    token,
    user: sanitizeUser(user),
  });
});

// Bonus: Forgot password & Reset password
router.post('/forgot-password', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const user = db.prepare('SELECT id, email FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.status(404).json({ error: 'No account found with this email' });
  }

  const resetToken = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

  db.prepare(
    'INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)'
  ).run(user.id, resetToken, expiresAt);

  return res.json({
    message: 'Password reset token generated',
    resetToken,
    expiresAt,
  });
});

router.post('/reset-password', (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Valid reset token and newPassword (min 6 chars) are required' });
  }

  const resetRow = db
    .prepare('SELECT * FROM password_resets WHERE token = ? AND used = 0')
    .get(token);

  if (!resetRow || new Date(resetRow.expires_at) < new Date()) {
    return res.status(400).json({ error: 'Invalid or expired reset token' });
  }

  const newHash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, resetRow.user_id);
  db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?').run(resetRow.id);

  return res.json({ message: 'Password updated successfully' });
});

// Bonus: Sign in with Google
router.post('/google', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const fullName = (req.body.name || req.body.fullName || 'Google User').trim();
  const googleId = (req.body.googleId || req.body.sub || '').trim();
  const avatarUrl = (req.body.picture || req.body.avatar_url || '').trim();

  if (!email || !googleId) {
    return res.status(400).json({ error: 'Google email and googleId are required' });
  }

  let user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    const username = fullName.replace(/\s+/g, '');
    const result = db
      .prepare(
        `INSERT INTO users (username, full_name, email, google_id, avatar_url, role)
         VALUES (?, ?, ?, ?, ?, 'user')`
      )
      .run(username, fullName, email, googleId, avatarUrl);
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  } else if (!user.google_id) {
    db.prepare('UPDATE users SET google_id = ?, avatar_url = COALESCE(NULLIF(avatar_url, ""), ?) WHERE id = ?')
      .run(googleId, avatarUrl, user.id);
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
  }

  const token = signToken(user);
  return res.json({
    message: 'Google authentication successful',
    token,
    user: sanitizeUser(user),
  });
});

export default router;
