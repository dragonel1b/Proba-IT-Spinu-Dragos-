import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Tag, Vlog } from './models.js';

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in .env');
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB Atlas');
  await seedIfEmpty();
}

async function seedIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  const adminHash = bcrypt.hashSync('admin123', 10);
  const userHash = bcrypt.hashSync('parola123', 10);

  const admin = await User.create({
    username: 'AdminIT',
    full_name: 'Admin Departament IT',
    email: 'admin@it.ro',
    phone: '0700000000',
    password_hash: adminHash,
    role: 'admin',
    subscribers: 1250,
  });

  const user = await User.create({
    username: 'xXxL0rDm4k3rxXx',
    full_name: 'Dragos Spinu',
    email: 'dragos@it.ro',
    phone: '0712345678',
    password_hash: userHash,
    role: 'user',
    subscribers: 6789,
  });

  const tagNames = ['IT', 'SEDINTA', 'SPORT', 'Raffa', 'Hampi', 'Workshop', 'Victoria'];
  await Tag.insertMany(tagNames.map((name) => ({ name })), { ordered: false }).catch(() => {});

  await Vlog.insertMany([
    {
      user_id: user._id,
      title: 'ASSESMENT CENTER VLOG IT #1',
      description: 'Highlights de la sedinta si assessment center IT!',
      views: 200,
      likes_count: 100,
      tags: ['IT', 'SEDINTA'],
    },
    {
      user_id: user._id,
      title: 'EVRIKA VLOG IT#2',
      description: 'Momente tari de la evenimentul Evrika!',
      views: 200,
      likes_count: 30,
      tags: ['IT'],
    },
    {
      user_id: admin._id,
      title: 'RAFFA & HAMPI VS USAIN BOLT VLOG IT #66',
      description: 'Cursa anului din departamentul IT!',
      views: 1000,
      likes_count: 300,
      tags: ['IT', 'SPORT', 'Raffa', 'Hampi'],
    },
    {
      user_id: user._id,
      title: 'VLOG IT DE LA WORKSHOP',
      description: 'Workshop practic de dezvoltare web cu departamentul IT.',
      views: 500,
      likes_count: 99,
      tags: ['Workshop', 'IT', 'Victoria'],
    },
  ]);
}
