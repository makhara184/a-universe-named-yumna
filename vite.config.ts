import { copyFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { secretContentTemplate } from './api/_lib/secretTemplate';
import { normalizeSecretPhrase } from './api/_lib/secretPhrase';

const DEFAULT_SECRET_PHRASE = 'I LOVE YOU';

function sendJson(res: ServerResponse, status: number, data: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.end(JSON.stringify(data));
}

/**
 * Local-only stand-in for the serverless `/api/secret` function so the hidden
 * door can be opened while running `vite dev` or `vite preview`. The phrase is
 * checked here on the server side, never in the browser bundle. In production
 * the same check runs in `api/secret.ts` (Vercel) or `sites-worker.js` (Sites).
 */
function secretApiPlugin(secretPhrase: string): Plugin {
  const expected = normalizeSecretPhrase(secretPhrase || DEFAULT_SECRET_PHRASE);

  const middleware = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const path = (req.url || '').split('?')[0];
    if (path !== '/api/secret') {
      next();
      return;
    }
    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }
    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed.' });
      return;
    }

    let raw = '';
    req.on('data', (chunk: Buffer) => {
      raw += chunk.toString('utf8');
      if (raw.length > 20_000) req.destroy();
    });
    req.on('end', () => {
      let body: Record<string, unknown> = {};
      try {
        const parsed: unknown = JSON.parse(raw || '{}');
        if (parsed && typeof parsed === 'object') body = parsed as Record<string, unknown>;
      } catch {
        body = {};
      }
      const password = typeof body.password === 'string' ? body.password : '';
      if (!password.trim() || password.length > 200) {
        sendJson(res, 400, { error: 'Enter the secret word to open this door.' });
        return;
      }
      if (normalizeSecretPhrase(password) !== expected) {
        sendJson(res, 401, { error: 'That is not the secret word. Take a breath and try again.' });
        return;
      }
      sendJson(res, 200, { content: { ...secretContentTemplate, privatePhotos: [] }, photos: [] });
    });
    req.on('error', () => {
      if (!res.writableEnded) sendJson(res, 500, { error: 'The private door could not open right now. Please try again.' });
    });
  };

  return {
    name: 'yumna-secret-api',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    }
  };
}

/** GitHub Pages has no rewrite rules; 404.html lets deep links such as /secret load the app. */
function spa404Plugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'yumna-spa-404',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      try {
        copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, '404.html'));
      } catch {
        // The build did not produce an index.html; nothing to copy.
      }
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const siteUrl = (
    process.env.VITE_SITE_URL ||
    env.VITE_SITE_URL ||
    (vercelHost ? `https://${vercelHost}` : 'http://127.0.0.1:5173')
  ).replace(/\/+$/, '');
  // Base path for sub-folder hosting such as GitHub Pages project sites.
  // Empty or "/" keeps the site at the domain root.
  const rawBase = (env.VITE_BASE_PATH || '/').replace(/^\/+|\/+$/g, '');
  const basePath = rawBase ? `/${rawBase}/` : '/';

  function siteUrlPlugin(): Plugin {
    return {
      name: 'yumna-site-url',
      transformIndexHtml(html) {
        return html.replaceAll('%SITE_URL%', siteUrl);
      }
    };
  }

  return {
    base: basePath,
    plugins: [
      react(),
      siteUrlPlugin(),
      spa404Plugin(),
      secretApiPlugin(env.SECRET_DOOR_PASSWORD || ''),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',
        includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'robots.txt'],
        manifest: {
          name: 'A Universe Named Yumna',
          short_name: 'Yumna',
          description:
            'An entire universe, created for the girl who makes my little universe beautiful.',
          theme_color: '#430D25',
          background_color: '#260D1B',
          display: 'standalone',
          orientation: 'portrait-primary',
          start_url: './',
          scope: './',
          icons: [
            { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            {
              src: 'icons/icon-maskable-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable'
            }
          ]
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,woff2,ico,mp3}'],
          navigateFallback: `${basePath}index.html`,
          navigateFallbackDenylist: [/^\/api\//],
          cleanupOutdatedCaches: true,
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/.+\.supabase\.(co|in)\/storage\/v1\/object\/public\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'yumna-public-media',
                expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 }
              }
            }
          ]
        }
      })
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom', 'framer-motion'],
            supabase: ['@supabase/supabase-js']
          }
        }
      }
    },
    server: {
      host: '127.0.0.1',
      port: 5173
    },
    preview: {
      host: '127.0.0.1',
      port: 4173
    }
  };
});
