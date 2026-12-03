import { D1Database, R2Bucket } from "@cloudflare/workers-types";

export interface Env {
  DB: D1Database;
  R2: R2Bucket;
}

export interface User {
  id: number;
  username: string;
  password_hash: string;
  role: 'user' | 'pirate' | 'marine' | 'dasher' | 'admin';
  bio: string;
  avatar_url: string | null;
  banner_url: string | null;
  name_color: string;
  reputation: number;
  banned: number;
  ban_reason: string | null;
  created_at: number;
  updated_at: number;
}

export interface Session {
  id: string;
  user_id: number;
  expires_at: number;
  ip_address: string | null;
  user_agent: string | null;
  created_at: number;
}

export interface IndexEntry {
  id: number;
  letter: string;
  title: string;
  description: string | null;
  magnet_link: string;
  file_name: string;
  file_size: number;
  uploader_id: number;
  category: string;
  tags: string | null;
  downloads: number;
  created_at: number;
  updated_at: number;
}

export interface ForumCategory {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  display_order: number;
  created_at: number;
}

export interface ForumThread {
  id: number;
  category_id: number;
  title: string;
  content: string;
  author_id: number;
  is_pinned: number;
  is_locked: number;
  view_count: number;
  reply_count: number;
  last_reply_at: number | null;
  last_reply_by: number | null;
  created_at: number;
  updated_at: number;
}

export interface ForumComment {
  id: number;
  thread_id: number;
  author_id: number;
  content: string;
  parent_id: number | null;
  is_deleted: number;
  created_at: number;
  updated_at: number;
}

export interface ForumAttachment {
  id: number;
  thread_id: number | null;
  comment_id: number | null;
  uploader_id: number;
  magnet_link: string;
  file_name: string;
  file_size: number;
  created_at: number;
}

export interface ReputationVote {
  id: number;
  from_user_id: number;
  to_user_id: number;
  value: 1 | -1;
  created_at: number;
}

export interface Follow {
  id: number;
  follower_id: number;
  following_id: number;
  created_at: number;
}

export interface IPLog {
  id: number;
  user_id: number;
  username?: string;
  ip_address: string;
  action: string;
  details: string | null;
  created_at: number;
}

export interface UserPreferences {
  user_id: number;
  language: 'en' | 'it' | 'de';
  theme: 'light' | 'dark';
}

export async function getUserByUsername(db: D1Database, username: string): Promise<User | null> {
  const result = await db.prepare("SELECT * FROM users WHERE username = ?").bind(username).first();
  return result as User | null;
}

export async function getUserById(db: D1Database, id: number): Promise<User | null> {
  const result = await db.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
  return result as User | null;
}

export async function createUser(
  db: D1Database,
  username: string,
  passwordHash: string,
  role: User['role'] = 'user'
): Promise<number> {
  const result = await db.prepare(
    "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)"
  ).bind(username, passwordHash, role).run();
  return result.meta.last_row_id as number;
}

export async function updateUser(db: D1Database, id: number, data: Partial<User>): Promise<void> {
  const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
  if (fields.length === 0) return;
  const setClause = fields.map(f => `${f} = ?`).join(', ');
  const values = fields.map(f => (data as any)[f]);
  values.push(id);
  await db.prepare(`UPDATE users SET ${setClause}, updated_at = ? WHERE id = ?`).bind(...values, Date.now(), id).run();
}

export async function createSession(
  db: D1Database,
  sessionId: string,
  userId: number,
  expiresAt: number,
  ipAddress?: string,
  userAgent?: string
): Promise<void> {
  await db.prepare(
    "INSERT INTO sessions (id, user_id, expires_at, ip_address, user_agent) VALUES (?, ?, ?, ?, ?)"
  ).bind(sessionId, userId, expiresAt, ipAddress || null, userAgent || null).run();
}

export async function getSession(db: D1Database, sessionId: string): Promise<Session | null> {
  const result = await db.prepare("SELECT * FROM sessions WHERE id = ? AND expires_at > ?")
    .bind(sessionId, Date.now()).first();
  return result as Session | null;
}

export async function deleteSession(db: D1Database, sessionId: string): Promise<void> {
  await db.prepare("DELETE FROM sessions WHERE id = ?").bind(sessionId).run();
}

export async function deleteExpiredSessions(db: D1Database): Promise<void> {
  await db.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(Date.now()).run();
}

export async function logIP(
  db: D1Database,
  userId: number,
  ipAddress: string,
  action: string,
  details?: string
): Promise<void> {
  await db.prepare(
    "INSERT INTO ip_logs (user_id, ip_address, action, details) VALUES (?, ?, ?, ?)"
  ).bind(userId, ipAddress, action, details || null).run();
}

export async function getIPLogs(db: D1Database, limit = 100): Promise<IPLog[]> {
  const result = await db.prepare(
    "SELECT il.*, u.username FROM ip_logs il JOIN users u ON il.user_id = u.id ORDER BY il.created_at DESC LIMIT ?"
  ).bind(limit).all();
  return result.results as unknown as unknown as IPLog[];
}

export async function getAllUsers(db: D1Database): Promise<User[]> {
  const result = await db.prepare("SELECT * FROM users ORDER BY created_at DESC").all();
  return result.results as unknown as User[];
}

export async function getIndexEntries(db: D1Database, letter?: string): Promise<IndexEntry[]> {
  let query = "SELECT ie.*, u.username as uploader_name FROM index_entries ie JOIN users u ON ie.uploader_id = u.id";
  if (letter) {
    query += " WHERE ie.letter = ?";
    const result = await db.prepare(query + " ORDER BY ie.created_at DESC").bind(letter).all();
    return result.results as unknown as IndexEntry[];
  }
  const result = await db.prepare(query + " ORDER BY ie.letter, ie.created_at DESC").all();
  return result.results as unknown as IndexEntry[];
}

export async function createIndexEntry(
  db: D1Database,
  data: Omit<IndexEntry, 'id' | 'downloads' | 'created_at' | 'updated_at'>
): Promise<number> {
  const result = await db.prepare(
    `INSERT INTO index_entries (letter, title, description, magnet_link, file_name, file_size, uploader_id, category, tags)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(data.letter, data.title, data.description, data.magnet_link, data.file_name, data.file_size, data.uploader_id, data.category, data.tags).run();
  return result.meta.last_row_id as number;
}

export async function getForumCategories(db: D1Database): Promise<ForumCategory[]> {
  const result = await db.prepare("SELECT * FROM forum_categories ORDER BY display_order").all();
  return result.results as unknown as ForumCategory[];
}

export async function getForumThreads(db: D1Database, categoryId: number, limit = 50, offset = 0): Promise<ForumThread[]> {
  const result = await db.prepare(
    `SELECT ft.*, u.username as author_name, u.name_color as author_color, u.role as author_role
     FROM forum_threads ft
     JOIN users u ON ft.author_id = u.id
     WHERE ft.category_id = ?
     ORDER BY ft.is_pinned DESC, ft.last_reply_at DESC NULLS LAST, ft.created_at DESC
     LIMIT ? OFFSET ?`
  ).bind(categoryId, limit, offset).all();
  return result.results as unknown as ForumThread[];
}

export async function getForumThread(db: D1Database, id: number): Promise<(ForumThread & { author_name: string; author_color: string; author_role: string }) | null> {
  const result = await db.prepare(
    `SELECT ft.*, u.username as author_name, u.name_color as author_color, u.role as author_role
     FROM forum_threads ft
     JOIN users u ON ft.author_id = u.id
     WHERE ft.id = ?`
  ).bind(id).first();
  return result as (ForumThread & { author_name: string; author_color: string; author_role: string }) | null;
}

export async function createForumThread(
  db: D1Database,
  categoryId: number,
  title: string,
  content: string,
  authorId: number
): Promise<number> {
  const result = await db.prepare(
    "INSERT INTO forum_threads (category_id, title, content, author_id) VALUES (?, ?, ?, ?)"
  ).bind(categoryId, title, content, authorId).run();
  return result.meta.last_row_id as number;
}

export async function updateForumThread(db: D1Database, id: number, data: Partial<ForumThread>): Promise<void> {
  const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
  if (fields.length === 0) return;
  const setClause = fields.map(f => `${f} = ?`).join(', ');
  const values = fields.map(f => (data as any)[f]);
  values.push(id);
  await db.prepare(`UPDATE forum_threads SET ${setClause}, updated_at = ? WHERE id = ?`).bind(...values, Date.now(), id).run();
}

export async function incrementThreadViews(db: D1Database, id: number): Promise<void> {
  await db.prepare("UPDATE forum_threads SET view_count = view_count + 1 WHERE id = ?").bind(id).run();
}

export async function getForumComments(db: D1Database, threadId: number): Promise<(ForumComment & { author_name: string; author_color: string; author_role: string; author_avatar: string | null })[]> {
  const result = await db.prepare(
    `SELECT fc.*, u.username as author_name, u.name_color as author_color, u.role as author_role, u.avatar_url as author_avatar
     FROM forum_comments fc
     JOIN users u ON fc.author_id = u.id
     WHERE fc.thread_id = ? AND fc.is_deleted = 0
     ORDER BY fc.created_at ASC`
  ).bind(threadId).all();
  return result.results as unknown as (ForumComment & { author_name: string; author_color: string; author_role: string; author_avatar: string | null })[];
}

export async function createForumComment(
  db: D1Database,
  threadId: number,
  authorId: number,
  content: string,
  parentId?: number
): Promise<number> {
  const result = await db.prepare(
    "INSERT INTO forum_comments (thread_id, author_id, content, parent_id) VALUES (?, ?, ?, ?)"
  ).bind(threadId, authorId, content, parentId || null).run();

  await db.prepare(
    "UPDATE forum_threads SET reply_count = reply_count + 1, last_reply_at = ?, last_reply_by = ? WHERE id = ?"
  ).bind(Date.now(), authorId, threadId).run();

  return result.meta.last_row_id as number;
}

export async function deleteForumComment(db: D1Database, id: number): Promise<void> {
  await db.prepare("UPDATE forum_comments SET is_deleted = 1 WHERE id = ?").bind(id).run();
}

export async function createForumAttachment(
  db: D1Database,
  data: Omit<ForumAttachment, 'id' | 'created_at'>
): Promise<number> {
  const result = await db.prepare(
    `INSERT INTO forum_attachments (thread_id, comment_id, uploader_id, magnet_link, file_name, file_size)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(data.thread_id, data.comment_id, data.uploader_id, data.magnet_link, data.file_name, data.file_size).run();
  return result.meta.last_row_id as number;
}

export async function getForumAttachments(db: D1Database, threadId?: number, commentId?: number): Promise<ForumAttachment[]> {
  if (threadId) {
    const result = await db.prepare(
      "SELECT * FROM forum_attachments WHERE thread_id = ? ORDER BY created_at DESC"
    ).bind(threadId).all();
    return result.results as unknown as ForumAttachment[];
  }
  if (commentId) {
    const result = await db.prepare(
      "SELECT * FROM forum_attachments WHERE comment_id = ? ORDER BY created_at DESC"
    ).bind(commentId).all();
    return result.results as unknown as ForumAttachment[];
  }
  return [];
}

export async function voteReputation(
  db: D1Database,
  fromUserId: number,
  toUserId: number,
  value: 1 | -1
): Promise<boolean> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStart = Math.floor(today.getTime() / 1000);

  const existing = await db.prepare(
    "SELECT * FROM reputation_votes WHERE from_user_id = ? AND to_user_id = ? AND date(created_at, 'unixepoch') = date(?)"
  ).bind(fromUserId, toUserId, todayStart).first();

  if (existing) return false;

  await db.prepare(
    "INSERT INTO reputation_votes (from_user_id, to_user_id, value) VALUES (?, ?, ?)"
  ).bind(fromUserId, toUserId, value).run();

  await db.prepare(
    "UPDATE users SET reputation = reputation + ? WHERE id = ?"
  ).bind(value, toUserId).run();

  return true;
}

export async function getReputationVotes(db: D1Database, toUserId: number): Promise<ReputationVote[]> {
  const result = await db.prepare(
    "SELECT * FROM reputation_votes WHERE to_user_id = ? ORDER BY created_at DESC"
  ).bind(toUserId).all();
  return result.results as unknown as ReputationVote[];
}

export async function followUser(db: D1Database, followerId: number, followingId: number): Promise<boolean> {
  if (followerId === followingId) return false;

  const existing = await db.prepare(
    "SELECT * FROM follows WHERE follower_id = ? AND following_id = ?"
  ).bind(followerId, followingId).first();

  if (existing) return false;

  await db.prepare(
    "INSERT INTO follows (follower_id, following_id) VALUES (?, ?)"
  ).bind(followerId, followingId).run();

  return true;
}

export async function unfollowUser(db: D1Database, followerId: number, followingId: number): Promise<boolean> {
  const result = await db.prepare(
    "DELETE FROM follows WHERE follower_id = ? AND following_id = ?"
  ).bind(followerId, followingId).run();
  return (result.meta.changes ?? 0) > 0;
}

export async function getFollowers(db: D1Database, userId: number): Promise<User[]> {
  const result = await db.prepare(
    `SELECT u.* FROM users u
     JOIN follows f ON u.id = f.follower_id
     WHERE f.following_id = ?
     ORDER BY f.created_at DESC`
  ).bind(userId).all();
  return result.results as unknown as User[];
}

export async function getFollowing(db: D1Database, userId: number): Promise<User[]> {
  const result = await db.prepare(
    `SELECT u.* FROM users u
     JOIN follows f ON u.id = f.following_id
     WHERE f.follower_id = ?
     ORDER BY f.created_at DESC`
  ).bind(userId).all();
  return result.results as unknown as User[];
}

export async function isFollowing(db: D1Database, followerId: number, followingId: number): Promise<boolean> {
  const result = await db.prepare(
    "SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?"
  ).bind(followerId, followingId).first();
  return !!result;
}

export async function getUserPreferences(db: D1Database, userId: number): Promise<UserPreferences | null> {
  const result = await db.prepare("SELECT * FROM user_preferences WHERE user_id = ?").bind(userId).first();
  return result as UserPreferences | null;
}

export async function setUserPreferences(db: D1Database, userId: number, language: UserPreferences['language'], theme: UserPreferences['theme']): Promise<void> {
  await db.prepare(
    `INSERT INTO user_preferences (user_id, language, theme) VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET language = ?, theme = ?`
  ).bind(userId, language, theme, language, theme).run();
}

export async function updateUserRole(db: D1Database, userId: number, role: User['role']): Promise<void> {
  await db.prepare("UPDATE users SET role = ?, updated_at = ? WHERE id = ?").bind(role, Date.now(), userId).run();
}

export async function banUser(db: D1Database, userId: number, reason: string): Promise<void> {
  await db.prepare("UPDATE users SET banned = 1, ban_reason = ?, updated_at = ? WHERE id = ?").bind(reason, Date.now(), userId).run();
}

export async function unbanUser(db: D1Database, userId: number): Promise<void> {
  await db.prepare("UPDATE users SET banned = 0, ban_reason = NULL, updated_at = ? WHERE id = ?").bind(Date.now(), userId).run();
}