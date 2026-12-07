import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    full_name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    password_hash: { type: String, default: null },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    google_id: { type: String, default: null },
    subscribers: { type: Number, default: 0 },
    avatar_url: { type: String, default: '' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const tagSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
});

const vlogSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    video_url: { type: String, default: '' },
    thumbnail_url: { type: String, default: '' },
    views: { type: Number, default: 0 },
    likes_count: { type: Number, default: 0 },
    liked_by: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    tags: [{ type: String, trim: true }],
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const commentSchema = new mongoose.Schema(
  {
    vlog_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Vlog', required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, required: true, trim: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);

const passwordResetSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  token: { type: String, required: true, unique: true },
  expires_at: { type: Date, required: true },
  used: { type: Boolean, default: false },
});

export const User = mongoose.model('User', userSchema);
export const Tag = mongoose.model('Tag', tagSchema);
export const Vlog = mongoose.model('Vlog', vlogSchema);
export const Comment = mongoose.model('Comment', commentSchema);
export const PasswordReset = mongoose.model('PasswordReset', passwordResetSchema);
