// Vite config: React + Tailwind + PWA, plus a DEV-ONLY middleware that serves /api/read-label and /api/health
// from the same handlers the Vercel functions use, so `npm run dev` runs the UI and the API together.
// Environment variables for the dev API come from .env.local (loaded by Vite's loadEnv at dev-server start).
import { Readable } from 'node:stream';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function devApi(): Plugin {
  return {
    name: 'diraa-dev-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      const routes: Record<string, (request: Request) => Promise<Response>> = {
        '/api/read-label': async (request) => {
          const { handleReadLabel } = (await server.ssrLoadModule('/src/server/readLabelHandler.ts')) as typeof import('./src/server/readLabelHandler');
          const { defaultLimiter } = (await server.ssrLoadModule('/src/server/rateLimit.ts')) as typeof import('./src/server/rateLimit');
          return handleReadLabel(request, { env, limiter: defaultLimiter });
        },
        '/api/health': async (request) => {
          const { handleHealth } = (await server.ssrLoadModule('/src/server/healthHandler.ts')) as typeof import('./src/server/healthHandler');
          const { defaultLimiter } = (await server.ssrLoadModule('/src/server/rateLimit.ts')) as typeof import('./src/server/rateLimit');
          return handleHealth(request, { env, limiter: defaultLimiter });
        },
      };
      for (const [path, handler] of Object.entries(routes)) {
        server.middlewares.use(path, async (req, res) => {
          try {
            const headers = new Headers();
            for (const [k, v] of Object.entries(req.headers)) if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(', ') : v);
            const method = req.method ?? 'GET';
            const request = new Request(`http://${req.headers.host}${req.originalUrl ?? req.url}`, {
              method,
              headers,
              body: method === 'GET' || method === 'HEAD' ? undefined : (Readable.toWeb(req) as unknown as ReadableStream),
              // @ts-expect-error duplex is required for stream bodies in Node
              duplex: 'half',
            });
            const response = await handler(request);
            res.statusCode = response.status;
            response.headers.forEach((value, key) => res.setHeader(key, value));
            res.end(Buffer.from(await response.arrayBuffer()));
          } catch {
            res.statusCode = 500;
            res.setHeader('content-type', 'application/json');
            res.end(JSON.stringify({ error: 'internal_error' }));
          }
        });
      }
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    devApi(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/*.png'],
      manifest: {
        name: 'DIRAA CARE',
        short_name: 'DIRAA CARE',
        description: 'Photograph a food label and check it against draft G6PD rules. Information only.',
        theme_color: '#0f5e63',
        background_color: '#fafaf7',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,jpg}'],
        navigateFallbackDenylist: [/^\/api\//], // the API is never served from the cache
      },
    }),
  ],
});
