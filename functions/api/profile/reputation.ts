import { D1Database } from "@cloudflare/workers-types";
import { verifyToken } from '../../lib/auth';
import { voteReputation, getReputationVotes } from '../../lib/db';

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
    if (!payload) {
      return new Response(JSON.stringify({ error: 'Invalid session' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const body = await request.json();
    const { username, value } = body;

    if (!username || (value !== 1 && value !== -1)) {
      return new Response(JSON.stringify({ error: 'Invalid parameters' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const targetUser = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(username).first();
    if (!targetUser) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const targetId = (targetUser as any).id;

    if (targetId === payload.userId) {
      return new Response(JSON.stringify({ error: 'Cannot vote on yourself' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const success = await voteReputation(env.DB, payload.userId, targetId, value as 1 | -1);

    if (!success) {
      return new Response(JSON.stringify({ error: 'You can only vote once every 2 hours' }), {
        status: 429,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Get updated reputation
    const updatedUser = await env.DB.prepare("SELECT reputation FROM users WHERE id = ?").bind(targetId).first();

    return new Response(JSON.stringify({ reputation: (updatedUser as any)?.reputation || 0 }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Reputation vote error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}