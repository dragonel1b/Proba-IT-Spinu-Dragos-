import express from 'express';
import { db } from '../db.js';

const router = express.Router();

// GET /api/tags?search=...
router.get('/', (req, res) => {
  const search = (req.query.search || '').trim().toLowerCase();

  let tags;
  if (search) {
    tags = db
      .prepare('SELECT id, name FROM tags WHERE LOWER(name) LIKE ? ORDER BY name ASC')
      .all(`%${search}%`);
  } else {
    tags = db.prepare('SELECT id, name FROM tags ORDER BY name ASC').all();
  }

  return res.json({ tags });
});

export default router;
