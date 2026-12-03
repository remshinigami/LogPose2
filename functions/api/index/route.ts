import { D1Database } from "@cloudflare/workers-types";
import { verifyToken } from '../../lib/auth';
import { getIndexEntries, createIndexEntry, canUploadToIndex } from '../../lib/db';

export interface Env {
  DB: D1Database;
  R2: R2Bucket;
  JWT_SECRET: string;
}

export async function onRequestGet(context: { request: Request; env: Env; params: any }) {
  const { request, env } = context;

  try {
    const url = new URL(request.url);
    const letter = url.searchParams.get('letter');

    const entries = await getIndexEntries(env.DB, letter || undefined);

    return new Response(JSON.stringify({ entries }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Get index entries error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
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

    if (!canUploadToIndex(payload.role)) {
      return new Response(JSON.stringify({ error: 'Permission denied' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const body = await request.json();
    const { letter, title, description, magnetLink, fileName, fileSize, category, tags } = body;

    if (!letter || !title || !magnetLink || !fileName || !fileSize) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!/^[A-Z]$/.test(letter)) {
      return new Response(JSON.stringify({ error: 'Invalid letter' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const entryId = await createIndexEntry(env.DB, {
      letter,
      title,
      description,
      magnet_link: magnetLink,
      file_name: fileName,
      file_size: fileSize,
      uploader_id: payload.userId,
      category: category || 'general',
      tags: tags || null,
    });

    return new Response(JSON.stringify({ id: entryId }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Create index entry error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}