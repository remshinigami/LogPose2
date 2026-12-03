import { D1Database } from "@cloudflare/workers-types";
import { hashPassword, createToken } from '../../lib/auth';
import { getUserByUsername, createUser, createSession, logIP } from '../../lib/db';

export interface Env {
  DB: D1Database;
  R2: R2Bucket;
  JWT_SECRET: string;
}

export async function onRequestPost(context: { request: Request; env: Env; params: any }) {
  const { request, env } = context;

  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return new Response(JSON.stringify({ error: 'Username and password are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (username.length < 3 || username.length > 20) {
      return new Response(JSON.stringify({ error: 'Username must be 3-20 characters' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return new Response(JSON.stringify({ error: 'Username can only contain letters, numbers, and underscores' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (password.length < 6) {
      return new Response(JSON.stringify({ error: 'Password must be at least 6 characters' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const existingUser = await getUserByUsername(env.DB, username);

    if (existingUser) {
      return new Response(JSON.stringify({ error: 'Username is already taken' }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const hashedPassword = await hashPassword(password);
    const userId = await createUser(env.DB, username, hashedPassword, 'user');
    const newUser = await getUserByUsername(env.DB, username);

    if (!newUser) {
      return new Response(JSON.stringify({ error: 'Failed to create user' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const sessionId = crypto.randomUUID();
    const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000;

    await createSession(env.DB, sessionId, userId, expiresAt);
    await logIP(env.DB, userId, getClientIP(request), 'register', 'User registration');

    const token = await createToken({
      userId: newUser.id,
      username: newUser.username,
      role: newUser.role,
    });

    const response = new Response(JSON.stringify({ user: newUser }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });

    response.headers.set('Set-Cookie', `session=${token}; HttpOnly; Secure; SameSite=Lax; Max-Age=${30 * 24 * 60 * 60}; Path=/`);
    return response;
  } catch (error) {
    console.error('Register error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

function getClientIP(request: Request): string {
  const cf = (request as any).cf;
  if (cf?.connectingIP) return cf.connectingIP;
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return 'unknown';
}