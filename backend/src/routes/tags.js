import express from 'express';
import { Tag } from '../models.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    const filter = search
      ? { name: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }
      : {};

    const tags = await Tag.find(filter).sort({ name: 1 });
    return res.json({
      tags: tags.map((t) => ({ id: t._id.toString(), name: t.name })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
