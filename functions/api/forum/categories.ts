import { D1Database } from "@cloudflare/workers-types";
import { getForumCategories } from '../../lib/db';

export interface Env {
  DB: D1Database;
  R2: R2Bucket;
  JWT_SECRET: string;
}

export async function onRequestGet(context: { request: Request; env: Env; params: any }) {
  const { env } = context;

  try {
    const categories = await getForumCategories(env.DB);

    return new Response(JSON.stringify({ categories }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Get forum categories error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}