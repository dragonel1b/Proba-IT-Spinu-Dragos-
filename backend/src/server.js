import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase } from './db.js';
import authRoutes, { handleRegister } from './routes/auth.js';
import userRoutes from './routes/users.js';
import vlogRoutes from './routes/vlogs.js';
import tagRoutes from './routes/tags.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 6969;

initDatabase();

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'it-vlogs-backend' });
});

app.use('/api/auth', authRoutes);
app.post('/user-post', handleRegister);
app.use('/api/users', userRoutes);
app.use('/api/vlogs', vlogRoutes);
app.use('/api/tags', tagRoutes);

// Global error handler (including multer errors)
app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`IT Vlogs backend running on http://localhost:${PORT}`);
});
