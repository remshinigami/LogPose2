import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || "logpose-super-secret-key-change-in-production"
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

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function setSessionCookie(payload: Omit<SessionPayload, 'expiresAt'>): Promise<void> {
  const token = await createToken(payload);
  const cookieStore = await cookies();
  cookieStore.set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_DURATION / 1000,
    path: "/",
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("session");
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

export function getMaxFileSize(role: string): number {
  switch (role) {
    case 'marine': return 15 * 1024 * 1024; // 15MB
    case 'pirate': return 5 * 1024 * 1024; // 5MB
    case 'dasher':
    case 'admin': return 300 * 1024 * 1024 * 1024; // 300GB
    default: return 0;
  }
}

export function canUploadGif(role: string): boolean {
  return role !== 'user';
}

export function getRoleDisplayName(role: string): string {
  const names: Record<string, string> = {
    user: 'User',
    pirate: 'Pirate',
    marine: 'Marine',
    dasher: 'Dasher',
    admin: 'Admin',
  };
  return names[role] || role;
}

export function getRoleColor(role: string): string {
  const colors: Record<string, string> = {
    user: '#1E90FF',
    pirate: '#FF8C00',
    marine: '#00CED1',
    dasher: '#FFD700',
    admin: '#FF4500',
  };
  return colors[role] || '#1E90FF';
}