import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { User, PasswordReset } from '../models.js';
import { signToken } from '../middleware/auth.js';

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user._id.toString(),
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

export async function handleRegister(req, res, next) {
  try {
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

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const password_hash = bcrypt.hashSync(password, 10);
    const user = await User.create({
      username,
      full_name: fullName,
      email,
      phone,
      password_hash,
      role: 'user',
    });

    const token = signToken(user);
    return res.status(201).json({
      message: 'User registered successfully',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

router.post('/register', handleRegister);

router.post('/login', async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || req.body.parola || '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user || !user.password_hash || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signToken(user);
    return res.json({
      message: 'Login successful',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'No account found with this email' });
    }

    const resetToken = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await PasswordReset.create({
      user_id: user._id,
      token: resetToken,
      expires_at: expiresAt,
    });

    return res.json({
      message: 'Password reset token generated',
      resetToken,
      expiresAt,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Valid reset token and newPassword (min 6 chars) are required' });
    }

    const resetRow = await PasswordReset.findOne({ token, used: false });
    if (!resetRow || resetRow.expires_at < new Date()) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    const newHash = bcrypt.hashSync(newPassword, 10);
    await User.findByIdAndUpdate(resetRow.user_id, { password_hash: newHash });
    resetRow.used = true;
    await resetRow.save();

    return res.json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
});

router.post('/google', async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const fullName = (req.body.name || req.body.fullName || 'Google User').trim();
    const googleId = (req.body.googleId || req.body.sub || '').trim();
    const avatarUrl = (req.body.picture || req.body.avatar_url || '').trim();

    if (!email || !googleId) {
      return res.status(400).json({ error: 'Google email and googleId are required' });
    }

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        username: fullName.replace(/\s+/g, ''),
        full_name: fullName,
        email,
        google_id: googleId,
        avatar_url: avatarUrl,
        role: 'user',
      });
    } else if (!user.google_id) {
      user.google_id = googleId;
      if (!user.avatar_url && avatarUrl) user.avatar_url = avatarUrl;
      await user.save();
    }

    const token = signToken(user);
    return res.json({
      message: 'Google authentication successful',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
