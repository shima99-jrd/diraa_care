// Vercel serverless function: GET /api/health. Booleans only. Logic is in src/server/healthHandler.ts.
import { handleHealth } from '../src/server/healthHandler.js';
import { defaultLimiter } from '../src/server/rateLimit.js';

export async function GET(request: Request): Promise<Response> {
  return handleHealth(request, { env: process.env, limiter: defaultLimiter });
}

export async function POST(): Promise<Response> {
  return new Response(JSON.stringify({ error: 'method_not_allowed' }), {
    status: 405,
    headers: { allow: 'GET', 'content-type': 'application/json' },
  });
}
