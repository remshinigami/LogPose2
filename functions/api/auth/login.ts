import { D1Database, R2Bucket } from "@cloudflare/workers-types";
import { hashPassword, verifyPassword, createToken, setSessionCookie } from '../../lib/auth';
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

    const user = await getUserByUsername(env.DB, username);

    if (!user) {
      // Check if it's a seeded admin
      if ((username === 'Rem' || username === 'Swarz') && password === 'nonsonounadmin') {
        const hashedPassword = await hashPassword(password);
        const userId = await createUser(env.DB, username, hashedPassword, 'admin');
        const newUser = await getUserByUsername(env.DB, username);

        if (newUser) {
          const sessionId = crypto.randomUUID();
          const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000;

          await createSession(env.DB, sessionId, userId, expiresAt);
          await logIP(env.DB, userId, getClientIP(request), 'login', 'Seeded admin first login');

          const token = await createToken({
            userId: newUser.id,
            username: newUser.username,
            role: newUser.role,
          });

          const response = new Response(JSON.stringify({ user: newUser }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });

          response.headers.set('Set-Cookie', `session=${token}; HttpOnly; Secure; SameSite=Lax; Max-Age=${30 * 24 * 60 * 60}; Path=/`);
          return response;
        }
      }

      return new Response(JSON.stringify({ error: 'Invalid username or password' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const isValid = await verifyPassword(password, user.password_hash);

    if (!isValid) {
      return new Response(JSON.stringify({ error: 'Invalid username or password' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (user.banned) {
      return new Response(JSON.stringify({ error: 'Account is banned', banReason: user.ban_reason }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const sessionId = crypto.randomUUID();
    const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000;

    await createSession(env.DB, sessionId, user.id, expiresAt);
    await logIP(env.DB, user.id, getClientIP(request), 'login', 'User login');

    const token = await createToken({
      userId: user.id,
      username: user.username,
      role: user.role,
    });

    const response = new Response(JSON.stringify({ user }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

    response.headers.set('Set-Cookie', `session=${token}; HttpOnly; Secure; SameSite=Lax; Max-Age=${30 * 24 * 60 * 60}; Path=/`);
    return response;
  } catch (error) {
    console.error('Login error:', error);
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