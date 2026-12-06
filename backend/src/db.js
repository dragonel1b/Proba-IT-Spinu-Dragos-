import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '..', 'database.sqlite');

export const db = new DatabaseSync(dbPath);

// Enable foreign keys
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT DEFAULT '',
      password_hash TEXT,
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
      google_id TEXT,
      subscribers INTEGER NOT NULL DEFAULT 0,
      avatar_url TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS vlogs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      video_url TEXT DEFAULT '',
      thumbnail_url TEXT DEFAULT '',
      views INTEGER NOT NULL DEFAULT 0,
      likes_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS vlog_tags (
      vlog_id INTEGER NOT NULL,
      tag_id INTEGER NOT NULL,
      PRIMARY KEY (vlog_id, tag_id),
      FOREIGN KEY (vlog_id) REFERENCES vlogs(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS vlog_likes (
      user_id INTEGER NOT NULL,
      vlog_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, vlog_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (vlog_id) REFERENCES vlogs(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vlog_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (vlog_id) REFERENCES vlogs(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  seedIfEmpty();
}

function seedIfEmpty() {
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (userCount > 0) return;

  const adminHash = bcrypt.hashSync('admin123', 10);
  const userHash = bcrypt.hashSync('parola123', 10);

  const insertUser = db.prepare(`
    INSERT INTO users (username, full_name, email, phone, password_hash, role, subscribers)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const adminId = insertUser.run(
    'AdminIT',
    'Admin Departament IT',
    'admin@it.ro',
    '0700000000',
    adminHash,
    'admin',
    1250
  ).lastInsertRowid;

  const userId = insertUser.run(
    'xXxL0rDm4k3rxXx',
    'Dragos Spinu',
    'dragos@it.ro',
    '0712345678',
    userHash,
    'user',
    6789
  ).lastInsertRowid;

  const insertVlog = db.prepare(`
    INSERT INTO vlogs (user_id, title, description, views, likes_count)
    VALUES (?, ?, ?, ?, ?)
  `);

  const v1 = insertVlog.run(
    userId,
    'ASSESMENT CENTER VLOG IT #1',
    'Highlights de la sedinta si assessment center IT!',
    200,
    100
  ).lastInsertRowid;

  const v2 = insertVlog.run(
    userId,
    'EVRIKA VLOG IT#2',
    'Momente tari de la evenimentul Evrika!',
    200,
    30
  ).lastInsertRowid;

  const v3 = insertVlog.run(
    adminId,
    'RAFFA & HAMPI VS USAIN BOLT VLOG IT #66',
    'Cursa anului din departamentul IT!',
    1000,
    300
  ).lastInsertRowid;

  const v4 = insertVlog.run(
    userId,
    'VLOG IT DE LA WORKSHOP',
    'Workshop practic de dezvoltare web cu departamentul IT.',
    500,
    99
  ).lastInsertRowid;

  const tagMap = new Map();
  const insertTag = db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)');
  const getTag = db.prepare('SELECT id FROM tags WHERE name = ?');
  const linkTag = db.prepare('INSERT OR IGNORE INTO vlog_tags (vlog_id, tag_id) VALUES (?, ?)');

  const attachTags = (vlogId, tagNames) => {
    for (const name of tagNames) {
      let tagId = tagMap.get(name);
      if (!tagId) {
        insertTag.run(name);
        tagId = getTag.get(name).id;
        tagMap.set(name, tagId);
      }
      linkTag.run(vlogId, tagId);
    }
  };

  attachTags(v1, ['IT', 'SEDINTA']);
  attachTags(v2, ['IT']);
  attachTags(v3, ['IT', 'SPORT', 'Raffa', 'Hampi']);
  attachTags(v4, ['Workshop', 'IT', 'Victoria']);
}
