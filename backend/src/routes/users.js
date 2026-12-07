import express from 'express';
import { User, Vlog } from '../models.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password_hash');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const vlogs = await Vlog.find({ user_id: user._id }).sort({ created_at: -1 });
    return res.json({
      user: {
        id: user._id.toString(),
        username: user.username,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        subscribers: user.subscribers,
        avatar_url: user.avatar_url,
        created_at: user.created_at,
      },
      vlogs: vlogs.map((v) => ({
        id: v._id.toString(),
        user_id: v.user_id.toString(),
        title: v.title,
        description: v.description,
        video_url: v.video_url,
        thumbnail_url: v.thumbnail_url,
        views: v.views,
        likes_count: v.likes_count,
        tags: v.tags,
        created_at: v.created_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.put('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (req.body.username !== undefined) user.username = String(req.body.username).trim();
    if (req.body.full_name !== undefined) user.full_name = String(req.body.full_name).trim();
    if (req.body.phone !== undefined) user.phone = String(req.body.phone).trim();
    if (req.body.avatar_url !== undefined) user.avatar_url = String(req.body.avatar_url).trim();

    await user.save();

    return res.json({
      message: 'Profile updated',
      user: {
        id: user._id.toString(),
        username: user.username,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        subscribers: user.subscribers,
        avatar_url: user.avatar_url,
        created_at: user.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
