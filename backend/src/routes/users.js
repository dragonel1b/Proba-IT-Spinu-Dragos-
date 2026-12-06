import express from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

function getVlogTags(vlogId) {
  return db
    .prepare(
      `SELECT t.name FROM tags t
       INNER JOIN vlog_tags vt ON vt.tag_id = t.id
       WHERE vt.vlog_id = ?
       ORDER BY t.name ASC`
    )
    .all(vlogId)
    .map((r) => r.name);
}

router.get('/me', requireAuth, (req, res) => {
  const user = db
    .prepare(
      `SELECT id, username, full_name, email, phone, role, subscribers, avatar_url, created_at
       FROM users WHERE id = ?`
    )
    .get(req.user.id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const vlogs = db
    .prepare('SELECT * FROM vlogs WHERE user_id = ? ORDER BY created_at DESC, id DESC')
    .all(user.id)
    .map((v) => ({
      ...v,
      tags: getVlogTags(v.id),
    }));

  return res.json({ user, vlogs });
});

router.put('/me', requireAuth, (req, res) => {
  const { username, full_name, phone, avatar_url } = req.body;
  const current = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!current) {
    return res.status(404).json({ error: 'User not found' });
  }

  db.prepare(
    `UPDATE users
     SET username = ?, full_name = ?, phone = ?, avatar_url = ?
     WHERE id = ?`
  ).run(
    (username ?? current.username).trim(),
    (full_name ?? current.full_name).trim(),
    (phone ?? current.phone).trim(),
    (avatar_url ?? current.avatar_url).trim(),
    req.user.id
  );

  const updated = db
    .prepare(
      `SELECT id, username, full_name, email, phone, role, subscribers, avatar_url, created_at
       FROM users WHERE id = ?`
    )
    .get(req.user.id);

  return res.json({ message: 'Profile updated', user: updated });
});

export default router;
