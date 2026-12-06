import express from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db } from '../db.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB max
});

const router = express.Router();

function parseTags(rawTags) {
  if (!rawTags) return [];
  if (Array.isArray(rawTags)) {
    return rawTags.map((t) => String(t).trim()).filter(Boolean);
  }
  return String(rawTags)
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

function syncVlogTags(vlogId, tagNames) {
  db.prepare('DELETE FROM vlog_tags WHERE vlog_id = ?').run(vlogId);
  const insertTag = db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)');
  const getTag = db.prepare('SELECT id FROM tags WHERE name = ?');
  const linkTag = db.prepare('INSERT OR IGNORE INTO vlog_tags (vlog_id, tag_id) VALUES (?, ?)');

  for (const name of tagNames) {
    insertTag.run(name);
    const tag = getTag.get(name);
    if (tag) {
      linkTag.run(vlogId, tag.id);
    }
  }
}

function enrichVlog(vlog, currentUserId = null) {
  const tags = db
    .prepare(
      `SELECT t.name FROM tags t
       INNER JOIN vlog_tags vt ON vt.tag_id = t.id
       WHERE vt.vlog_id = ?
       ORDER BY t.name ASC`
    )
    .all(vlog.id)
    .map((r) => r.name);

  const likedByMe = currentUserId
    ? Boolean(
        db
          .prepare('SELECT 1 FROM vlog_likes WHERE user_id = ? AND vlog_id = ?')
          .get(currentUserId, vlog.id)
      )
    : false;

  return {
    ...vlog,
    tags,
    likedByMe,
  };
}

// GET /api/vlogs - list all vlogs, filter by ?search= and ?tags=tag1,tag2 (OR logic)
router.get('/', optionalAuth, (req, res) => {
  const search = (req.query.search || '').trim().toLowerCase();
  const tagFilter = parseTags(req.query.tags);
  const userId = req.user?.id || null;

  let rows;
  if (tagFilter.length > 0) {
    const placeholders = tagFilter.map(() => '?').join(', ');
    rows = db
      .prepare(
        `SELECT DISTINCT v.*, u.username AS creator_username, u.full_name AS creator_name
         FROM vlogs v
         INNER JOIN users u ON u.id = v.user_id
         INNER JOIN vlog_tags vt ON vt.vlog_id = v.id
         INNER JOIN tags t ON t.id = vt.tag_id
         WHERE LOWER(t.name) IN (${placeholders})
         ORDER BY v.created_at DESC, v.id DESC`
      )
      .all(...tagFilter.map((t) => t.toLowerCase()));
  } else {
    rows = db
      .prepare(
        `SELECT v.*, u.username AS creator_username, u.full_name AS creator_name
         FROM vlogs v
         INNER JOIN users u ON u.id = v.user_id
         ORDER BY v.created_at DESC, v.id DESC`
      )
      .all();
  }

  let vlogs = rows.map((row) => enrichVlog(row, userId));

  if (search) {
    vlogs = vlogs.filter(
      (v) =>
        v.title.toLowerCase().includes(search) ||
        v.description.toLowerCase().includes(search) ||
        v.tags.some((t) => t.toLowerCase().includes(search))
    );
  }

  return res.json({ vlogs });
});

// GET /api/vlogs/leaderboard - top N vlogs sorted descending by likes_count
router.get('/leaderboard', optionalAuth, (req, res) => {
  const limit = Math.max(1, Math.min(20, Number(req.query.limit) || 3));
  const userId = req.user?.id || null;

  const rows = db
    .prepare(
      `SELECT v.*, u.username AS creator_username, u.full_name AS creator_name
       FROM vlogs v
       INNER JOIN users u ON u.id = v.user_id
       ORDER BY v.likes_count DESC, v.views DESC
       LIMIT ?`
    )
    .all(limit);

  return res.json({
    vlogs: rows.map((row) => enrichVlog(row, userId)),
  });
});

// GET /api/vlogs/:id - single vlog details + comments (increments views)
router.get('/:id', optionalAuth, (req, res) => {
  const vlogId = Number(req.params.id);
  const userId = req.user?.id || null;

  const existing = db.prepare('SELECT id FROM vlogs WHERE id = ?').get(vlogId);
  if (!existing) {
    return res.status(404).json({ error: 'Vlog not found' });
  }

  db.prepare('UPDATE vlogs SET views = views + 1 WHERE id = ?').run(vlogId);

  const row = db
    .prepare(
      `SELECT v.*, u.username AS creator_username, u.full_name AS creator_name
       FROM vlogs v
       INNER JOIN users u ON u.id = v.user_id
       WHERE v.id = ?`
    )
    .get(vlogId);

  const comments = db
    .prepare(
      `SELECT c.id, c.text, c.created_at, u.id AS user_id, u.username
       FROM comments c
       INNER JOIN users u ON u.id = c.user_id
       WHERE c.vlog_id = ?
       ORDER BY c.created_at DESC, c.id DESC`
    )
    .all(vlogId);

  return res.json({
    vlog: {
      ...enrichVlog(row, userId),
      comments,
    },
  });
});

// POST /api/vlogs - create a vlog (with optional video & thumbnail file upload)
router.post(
  '/',
  requireAuth,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]),
  (req, res) => {
    const title = (req.body.title || req.body.videoName || '').trim();
    const description = (req.body.description || '').trim();
    const tags = parseTags(req.body.tags);

    if (!title) {
      return res.status(400).json({ error: 'Vlog title is required' });
    }

    const videoFile = req.files?.video?.[0];
    const thumbFile = req.files?.thumbnail?.[0];

    const videoUrl = videoFile
      ? `/uploads/${videoFile.filename}`
      : (req.body.video_url || '').trim();
    const thumbnailUrl = thumbFile
      ? `/uploads/${thumbFile.filename}`
      : (req.body.thumbnail_url || '').trim();

    const result = db
      .prepare(
        `INSERT INTO vlogs (user_id, title, description, video_url, thumbnail_url)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(req.user.id, title, description, videoUrl, thumbnailUrl);

    const vlogId = Number(result.lastInsertRowid);
    if (tags.length > 0) {
      syncVlogTags(vlogId, tags);
    }

    const created = db
      .prepare(
        `SELECT v.*, u.username AS creator_username, u.full_name AS creator_name
         FROM vlogs v
         INNER JOIN users u ON u.id = v.user_id
         WHERE v.id = ?`
      )
      .get(vlogId);

    return res.status(201).json({
      message: 'Vlog created successfully',
      vlog: enrichVlog(created, req.user.id),
    });
  }
);

// PUT /api/vlogs/:id - edit vlog (owner or admin only)
router.put('/:id', requireAuth, (req, res) => {
  const vlogId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM vlogs WHERE id = ?').get(vlogId);

  if (!existing) {
    return res.status(404).json({ error: 'Vlog not found' });
  }

  if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: you can only edit your own vlogs' });
  }

  const title = (req.body.title ?? existing.title).trim();
  const description = (req.body.description ?? existing.description).trim();

  if (!title) {
    return res.status(400).json({ error: 'Vlog title cannot be empty' });
  }

  db.prepare('UPDATE vlogs SET title = ?, description = ? WHERE id = ?').run(
    title,
    description,
    vlogId
  );

  if (req.body.tags !== undefined) {
    syncVlogTags(vlogId, parseTags(req.body.tags));
  }

  const updated = db
    .prepare(
      `SELECT v.*, u.username AS creator_username, u.full_name AS creator_name
       FROM vlogs v
       INNER JOIN users u ON u.id = v.user_id
       WHERE v.id = ?`
    )
    .get(vlogId);

  return res.json({
    message: 'Vlog updated successfully',
    vlog: enrichVlog(updated, req.user.id),
  });
});

// DELETE /api/vlogs/:id - delete vlog (owner or admin only)
router.delete('/:id', requireAuth, (req, res) => {
  const vlogId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM vlogs WHERE id = ?').get(vlogId);

  if (!existing) {
    return res.status(404).json({ error: 'Vlog not found' });
  }

  if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: you can only delete your own vlogs' });
  }

  db.prepare('DELETE FROM vlogs WHERE id = ?').run(vlogId);
  return res.json({ message: 'Vlog deleted successfully' });
});

// POST /api/vlogs/:id/like - persistent toggle like/unlike
router.post('/:id/like', requireAuth, (req, res) => {
  const vlogId = Number(req.params.id);
  const vlog = db.prepare('SELECT id, likes_count FROM vlogs WHERE id = ?').get(vlogId);

  if (!vlog) {
    return res.status(404).json({ error: 'Vlog not found' });
  }

  const existingLike = db
    .prepare('SELECT 1 FROM vlog_likes WHERE user_id = ? AND vlog_id = ?')
    .get(req.user.id, vlogId);

  let liked;
  if (existingLike) {
    db.prepare('DELETE FROM vlog_likes WHERE user_id = ? AND vlog_id = ?').run(req.user.id, vlogId);
    db.prepare('UPDATE vlogs SET likes_count = MAX(0, likes_count - 1) WHERE id = ?').run(vlogId);
    liked = false;
  } else {
    db.prepare('INSERT INTO vlog_likes (user_id, vlog_id) VALUES (?, ?)').run(req.user.id, vlogId);
    db.prepare('UPDATE vlogs SET likes_count = likes_count + 1 WHERE id = ?').run(vlogId);
    liked = true;
  }

  const updated = db.prepare('SELECT likes_count FROM vlogs WHERE id = ?').get(vlogId);
  return res.json({
    vlog_id: vlogId,
    liked,
    likes_count: updated.likes_count,
  });
});

// POST /api/vlogs/:id/comments - add a comment
router.post('/:id/comments', requireAuth, (req, res) => {
  const vlogId = Number(req.params.id);
  const text = (req.body.text || '').trim();

  if (!text) {
    return res.status(400).json({ error: 'Comment text is required' });
  }

  const vlog = db.prepare('SELECT id FROM vlogs WHERE id = ?').get(vlogId);
  if (!vlog) {
    return res.status(404).json({ error: 'Vlog not found' });
  }

  const result = db
    .prepare('INSERT INTO comments (vlog_id, user_id, text) VALUES (?, ?, ?)')
    .run(vlogId, req.user.id, text);

  const comment = db
    .prepare(
      `SELECT c.id, c.text, c.created_at, u.id AS user_id, u.username
       FROM comments c
       INNER JOIN users u ON u.id = c.user_id
       WHERE c.id = ?`
    )
    .get(result.lastInsertRowid);

  return res.status(201).json({ comment });
});

export default router;
