import { verifyToken } from '../lib/auth';

// Type declarations for Cloudflare Workers
interface D1Database {}
interface R2Bucket {}

export async function onRequest(context: { request: Request; env: Env; next: () => Promise<Response> }) {
  const { request, env, next } = context;

  // Add CORS headers for API routes
  const response = await next();

  // Add security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  return response;
}

export interface Env {
  DB: D1Database;
  R2: R2Bucket;
  JWT_SECRET: string;
}