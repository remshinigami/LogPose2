-- LogPose Database Schema
-- Run with: wrangler d1 execute logpose-db --local --file=./schema.sql

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'pirate', 'marine', 'dasher', 'admin')),
  bio TEXT DEFAULT '',
  avatar_url TEXT,
  banner_url TEXT,
  name_color TEXT DEFAULT '#1E90FF',
  reputation INTEGER DEFAULT 0,
  banned INTEGER DEFAULT 0,
  ban_reason TEXT,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

-- Sessions table for authentication
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Index entries (A-Z torrents)
CREATE TABLE IF NOT EXISTS index_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  letter TEXT NOT NULL CHECK (letter GLOB '[A-Z]'),
  title TEXT NOT NULL,
  description TEXT,
  magnet_link TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  uploader_id INTEGER NOT NULL,
  category TEXT DEFAULT 'general',
  tags TEXT,
  downloads INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (uploader_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Forum categories
CREATE TABLE IF NOT EXISTS forum_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  display_order INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

-- Forum threads
CREATE TABLE IF NOT EXISTS forum_threads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  author_id INTEGER NOT NULL,
  is_pinned INTEGER DEFAULT 0,
  is_locked INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  reply_count INTEGER DEFAULT 0,
  last_reply_at INTEGER,
  last_reply_by INTEGER,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (category_id) REFERENCES forum_categories(id) ON DELETE CASCADE,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (last_reply_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Forum comments
CREATE TABLE IF NOT EXISTS forum_comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  thread_id INTEGER NOT NULL,
  author_id INTEGER NOT NULL,
  content TEXT NOT NULL,
  parent_id INTEGER,
  is_deleted INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (thread_id) REFERENCES forum_threads(id) ON DELETE CASCADE,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_id) REFERENCES forum_comments(id) ON DELETE CASCADE
);

-- Forum attachments (torrents)
CREATE TABLE IF NOT EXISTS forum_attachments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  thread_id INTEGER,
  comment_id INTEGER,
  uploader_id INTEGER NOT NULL,
  magnet_link TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (thread_id) REFERENCES forum_threads(id) ON DELETE CASCADE,
  FOREIGN KEY (comment_id) REFERENCES forum_comments(id) ON DELETE CASCADE,
  FOREIGN KEY (uploader_id) REFERENCES users(id) ON DELETE CASCADE,
  CHECK (thread_id IS NOT NULL OR comment_id IS NOT NULL)
);

-- Reputation votes
CREATE TABLE IF NOT EXISTS reputation_votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  from_user_id INTEGER NOT NULL,
  to_user_id INTEGER NOT NULL,
  value INTEGER NOT NULL CHECK (value IN (1, -1)),
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE (from_user_id, to_user_id, date(created_at, 'unixepoch'))
);

-- Follows
CREATE TABLE IF NOT EXISTS follows (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  follower_id INTEGER NOT NULL,
  following_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE (follower_id, following_id)
);

-- IP Logs for admin panel
CREATE TABLE IF NOT EXISTS ip_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  ip_address TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Language preferences
CREATE TABLE IF NOT EXISTS user_preferences (
  user_id INTEGER PRIMARY KEY,
  language TEXT DEFAULT 'en' CHECK (language IN ('en', 'it', 'de')),
  theme TEXT DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert default forum categories
INSERT OR IGNORE INTO forum_categories (slug, name, description, icon, display_order) VALUES
  ('gaming', 'Gaming', 'Discuss games, cheats, and gaming news', '🎮', 1),
  ('cheat', 'Cheat', 'Game hacks, trainers, and cheat tables', '🎯', 2),
  ('breach', 'Breach', 'Data breaches, leaks, and security discussions', '🔓', 3);

-- Seed admin users (passwords will be hashed by the application on first run)
-- These are placeholder - actual hashes created on first login/register
INSERT OR IGNORE INTO users (username, password_hash, role, name_color, reputation) VALUES
  ('Rem', '$2a$10$placeholder_hash_will_be_replaced', 'admin', '#FF4500', 9999),
  ('Swarz', '$2a$10$placeholder_hash_will_be_replaced', 'admin', '#FF4500', 9999);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_index_entries_letter ON index_entries(letter);
CREATE INDEX IF NOT EXISTS idx_index_entries_uploader ON index_entries(uploader_id);
CREATE INDEX IF NOT EXISTS idx_forum_threads_category ON forum_threads(category_id);
CREATE INDEX IF NOT EXISTS idx_forum_threads_author ON forum_threads(author_id);
CREATE INDEX IF NOT EXISTS idx_forum_comments_thread ON forum_comments(thread_id);
CREATE INDEX IF NOT EXISTS idx_forum_comments_author ON forum_comments(author_id);
CREATE INDEX IF NOT EXISTS idx_reputation_votes_to ON reputation_votes(to_user_id);
CREATE INDEX IF NOT EXISTS idx_ip_logs_user ON ip_logs(user_id);