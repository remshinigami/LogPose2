import { D1Database } from "@cloudflare/workers-types";
import { verifyToken } from '../../lib/auth';
import { getForumThreads, getForumThread, createForumThread, createForumAttachment, incrementThreadViews, getForumAttachments } from '../../lib/db';

export interface Env {
  DB: D1Database;
  R2: R2Bucket;
  JWT_SECRET: string;
}

export async function onRequestGet(context: { request: Request; env: Env; params: any }) {
  const { request, env } = context;

  try {
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
    const page = parseInt(url.searchParams.get('page') || '1');

    if (!category) {
      return new Response(JSON.stringify({ error: 'Category is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Get category ID from slug
    const categories = await env.DB.prepare("SELECT id FROM forum_categories WHERE slug = ?").bind(category).first();
    if (!categories) {
      return new Response(JSON.stringify({ error: 'Category not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const categoryId = (categories as any).id;
    const threads = await getForumThreads(env.DB, categoryId, 20, (page - 1) * 20);

    return new Response(JSON.stringify({ threads }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Get forum threads error:', error);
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

    const body = await request.json();
    const { category, title, content, magnetLink, fileName, fileSize } = body;

    if (!category || !title || !content) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Get category ID from slug
    const catResult = await env.DB.prepare("SELECT id FROM forum_categories WHERE slug = ?").bind(category).first();
    if (!catResult) {
      return new Response(JSON.stringify({ error: 'Category not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const categoryId = (catResult as any).id;
    const threadId = await createForumThread(env.DB, categoryId, title, content, payload.userId);

    // Add attachment if provided
    if (magnetLink && fileName && fileSize) {
      await createForumAttachment(env.DB, {
        thread_id: threadId,
        comment_id: null,
        uploader_id: payload.userId,
        magnet_link: magnetLink,
        file_name: fileName,
        file_size: fileSize,
      });
    }

    return new Response(JSON.stringify({ id: threadId }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Create forum thread error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}