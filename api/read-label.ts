// Vercel serverless function: POST /api/read-label. All logic is in src/server/readLabelHandler.ts.
// Same-origin only: no CORS headers, no OPTIONS handler.
import { handleReadLabel } from '../src/server/readLabelHandler.js';
import { defaultLimiter } from '../src/server/rateLimit.js';

export async function POST(request: Request): Promise<Response> {
  return handleReadLabel(request, { env: process.env, limiter: defaultLimiter });
}

export async function GET(): Promise<Response> {
  return new Response(JSON.stringify({ error: 'method_not_allowed' }), {
    status: 405,
    headers: { allow: 'POST', 'content-type': 'application/json' },
  });
}
