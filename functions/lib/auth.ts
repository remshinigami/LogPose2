import { SignJWT, jwtVerify } from "jose";
import * as bcrypt from "bcryptjs";

const SECRET_KEY = new TextEncoder().encode(
  "logpose-super-secret-key-change-in-production"
);

const SESSION_DURATION = 60 * 60 * 24 * 30 * 1000; // 30 days

export interface SessionPayload {
  userId: number;
  username: string;
  role: string;
  expiresAt: number;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createToken(payload: Omit<SessionPayload, 'expiresAt'>): Promise<string> {
  const expiresAt = Date.now() + SESSION_DURATION;
  return new SignJWT({ ...payload, expiresAt })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(SECRET_KEY);
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export function canUploadToIndex(role: string): boolean {
  return role === 'admin' || role === 'dasher';
}

export function canManageUsers(role: string): boolean {
  return role === 'admin';
}

export function canDeletePosts(role: string): boolean {
  return role === 'admin';
}