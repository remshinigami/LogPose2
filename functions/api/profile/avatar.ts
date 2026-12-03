import { D1Database, R2Bucket } from "@cloudflare/workers-types";
import { verifyToken } from '../../lib/auth';
import { updateUser, canUploadGif, getMaxFileSize } from '../../lib/db';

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

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as 'avatar' | 'banner';

    if (!file || !type) {
      return new Response(JSON.stringify({ error: 'File and type are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return new Response(JSON.stringify({ error: 'File must be an image' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Check GIF permission
    if (file.type === 'image/gif' && !canUploadGif(payload.role)) {
      return new Response(JSON.stringify({ error: 'GIF uploads require Pirate role or higher' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Check file size
    const maxSize = getMaxFileSize(payload.role);
    if (file.size > maxSize) {
      return new Response(JSON.stringify({ error: `File too large. Max size: ${maxSize} bytes` }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Upload to R2
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `${type}s/${payload.userId}/${Date.now()}.${fileExt}`;

    const arrayBuffer = await file.arrayBuffer();
    await env.R2.put(fileName, arrayBuffer, {
      httpMetadata: {
        contentType: file.type,
        cacheControl: 'public, max-age=31536000',
      },
    });

    // Generate public URL
    const url = `https://${env.R2.bucket_name}.r2.dev/${fileName}`;

    // Update user in DB
    const field = type === 'avatar' ? 'avatar_url' : 'banner_url';
    await updateUser(env.DB, payload.userId, { [field]: url } as any);

    return new Response(JSON.stringify({ url }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}