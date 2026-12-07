import express from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { Vlog, Tag, Comment } from '../models.js';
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
  limits: { fileSize: 100 * 1024 * 1024 },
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

async function ensureTagsExist(tagNames) {
  for (const name of tagNames) {
    await Tag.updateOne({ name }, { $setOnInsert: { name } }, { upsert: true });
  }
}

function formatVlog(vlog, currentUserId = null) {
  const creator = vlog.user_id && typeof vlog.user_id === 'object' ? vlog.user_id : null;
  const likedByMe = currentUserId
    ? vlog.liked_by.some((uid) => uid.toString() === currentUserId)
    : false;

  return {
    id: vlog._id.toString(),
    user_id: creator ? creator._id.toString() : vlog.user_id.toString(),
    creator_username: creator?.username || '',
    creator_name: creator?.full_name || '',
    title: vlog.title,
    description: vlog.description,
    video_url: vlog.video_url,
    thumbnail_url: vlog.thumbnail_url,
    views: vlog.views,
    likes_count: vlog.likes_count,
    tags: vlog.tags,
    likedByMe,
    created_at: vlog.created_at,
  };
}

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    const tagFilter = parseTags(req.query.tags);
    const userId = req.user?.id || null;

    const query = {};
    if (tagFilter.length > 0) {
      query.tags = {
        $in: tagFilter.map((t) => new RegExp(`^${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')),
      };
    }

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ title: regex }, { description: regex }, { tags: regex }];
    }

    const vlogs = await Vlog.find(query)
      .populate('user_id', 'username full_name')
      .sort({ created_at: -1 });

    return res.json({
      vlogs: vlogs.map((v) => formatVlog(v, userId)),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/leaderboard', optionalAuth, async (req, res, next) => {
  try {
    const limit = Math.max(1, Math.min(20, Number(req.query.limit) || 3));
    const userId = req.user?.id || null;

    const vlogs = await Vlog.find()
      .populate('user_id', 'username full_name')
      .sort({ likes_count: -1, views: -1 })
      .limit(limit);

    return res.json({
      vlogs: vlogs.map((v) => formatVlog(v, userId)),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Vlog not found' });
    }

    const vlog = await Vlog.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('user_id', 'username full_name');

    if (!vlog) {
      return res.status(404).json({ error: 'Vlog not found' });
    }

    const comments = await Comment.find({ vlog_id: vlog._id }).sort({ created_at: -1 });

    return res.json({
      vlog: {
        ...formatVlog(vlog, req.user?.id || null),
        comments: comments.map((c) => ({
          id: c._id.toString(),
          user_id: c.user_id.toString(),
          username: c.username,
          text: c.text,
          created_at: c.created_at,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  requireAuth,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]),
  async (req, res, next) => {
    try {
      const title = (req.body.title || req.body.videoName || '').trim();
      const description = (req.body.description || '').trim();
      const tags = parseTags(req.body.tags);

      if (!title) {
        return res.status(400).json({ error: 'Vlog title is required' });
      }

      const videoFile = req.files?.video?.[0];
      const thumbFile = req.files?.thumbnail?.[0];

      const video_url = videoFile
        ? `/uploads/${videoFile.filename}`
        : (req.body.video_url || '').trim();
      const thumbnail_url = thumbFile
        ? `/uploads/${thumbFile.filename}`
        : (req.body.thumbnail_url || '').trim();

      if (tags.length > 0) {
        await ensureTagsExist(tags);
      }

      const created = await Vlog.create({
        user_id: req.user.id,
        title,
        description,
        video_url,
        thumbnail_url,
        tags,
      });

      const populated = await Vlog.findById(created._id).populate('user_id', 'username full_name');
      return res.status(201).json({
        message: 'Vlog created successfully',
        vlog: formatVlog(populated, req.user.id),
      });
    } catch (err) {
      next(err);
    }
  }
);

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Vlog not found' });
    }

    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) {
      return res.status(404).json({ error: 'Vlog not found' });
    }

    if (vlog.user_id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: you can only edit your own vlogs' });
    }

    const title = (req.body.title ?? vlog.title).trim();
    if (!title) {
      return res.status(400).json({ error: 'Vlog title cannot be empty' });
    }

    vlog.title = title;
    if (req.body.description !== undefined) vlog.description = String(req.body.description).trim();
    if (req.body.tags !== undefined) {
      const tags = parseTags(req.body.tags);
      await ensureTagsExist(tags);
      vlog.tags = tags;
    }

    await vlog.save();
    const populated = await Vlog.findById(vlog._id).populate('user_id', 'username full_name');

    return res.json({
      message: 'Vlog updated successfully',
      vlog: formatVlog(populated, req.user.id),
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Vlog not found' });
    }

    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) {
      return res.status(404).json({ error: 'Vlog not found' });
    }

    if (vlog.user_id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: you can only delete your own vlogs' });
    }

    await Comment.deleteMany({ vlog_id: vlog._id });
    await vlog.deleteOne();

    return res.json({ message: 'Vlog deleted successfully' });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/like', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Vlog not found' });
    }

    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) {
      return res.status(404).json({ error: 'Vlog not found' });
    }

    const alreadyLiked = vlog.liked_by.some((uid) => uid.toString() === req.user.id);
    let liked;

    if (alreadyLiked) {
      vlog.liked_by = vlog.liked_by.filter((uid) => uid.toString() !== req.user.id);
      vlog.likes_count = Math.max(0, vlog.likes_count - 1);
      liked = false;
    } else {
      vlog.liked_by.push(req.user.id);
      vlog.likes_count += 1;
      liked = true;
    }

    await vlog.save();

    return res.json({
      vlog_id: vlog._id.toString(),
      liked,
      likes_count: vlog.likes_count,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/comments', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Vlog not found' });
    }

    const text = (req.body.text || '').trim();
    if (!text) {
      return res.status(400).json({ error: 'Comment text is required' });
    }

    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) {
      return res.status(404).json({ error: 'Vlog not found' });
    }

    const comment = await Comment.create({
      vlog_id: vlog._id,
      user_id: req.user.id,
      username: req.user.username,
      text,
    });

    return res.status(201).json({
      comment: {
        id: comment._id.toString(),
        user_id: comment.user_id.toString(),
        username: comment.username,
        text: comment.text,
        created_at: comment.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
