import { D1Database } from "@cloudflare/workers-types";
import { verifyToken, canManageUsers } from '../../../lib/auth';
import { banUser, unbanUser, logIP } from '../../../lib/db';

export interface Env {
  DB: D1Database;
  R2: R2Bucket;
  JWT_SECRET: string;
}

export async function onRequestPost(context: { request: Request; env: Env; params: any }) {
  const { request, env } = context;

  try {
    const cookieHeader = request.headers.get('Cookie');
    if (!cookieHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
      const [key, value] = cookie.trim().split('=');
      acc[key] = value;
      return acc;
    }, {} as Record<string, string>);

    const token = cookies.session;
    if (!token) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const payload = await verifyToken(token);
    if (!payload || !canManageUsers(payload.role)) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const body = await request.json();
    const { userId, banned, reason } = body;

    if (!userId || typeof banned !== 'boolean') {
      return new Response(JSON.stringify({ error: 'Invalid parameters' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (banned) {
      if (!reason || !reason.trim()) {
        return new Response(JSON.stringify({ error: 'Ban reason is required' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      await banUser(env.DB, userId, reason.trim());
      await logIP(env.DB, userId, getClientIP(request), 'ban', reason.trim());
    } else {
      await unbanUser(env.DB, userId);
      await logIP(env.DB, userId, getClientIP(request), 'unban', 'User unbanned');
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Admin ban error:', error);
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