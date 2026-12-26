import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const rootConfigFiles = [
  'config.json',
  'config.example.json',
  'config.blank.json',
  'config.schema.json',
  'config.seafood.example.json',
  'config.gelato.example.json',
  'config.cafe.example.json',
  'config.clinic.example.json',
  'config.fashion.example.json',
];

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
        manifest: {
          id: '/',
          name: 'SMH Digital Solutions',
          short_name: 'SMH',
          description: 'حلول رقمية ومنيوهات تفاعلية لتحويل إعلانات المطاعم والكافيهات لطلبات منظّمة على واتساب.',
          theme_color: '#020D1E',
          background_color: '#020D1E',
          display: 'standalone',
          orientation: 'portrait',
          dir: 'rtl',
          lang: 'ar',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          // Precache only the lean app shell + PWA icons (NOT all 6 demo businesses' images)
          globPatterns: ['**/*.{js,css,html,ico,svg,woff,woff2}', 'pwa-*.png', 'apple-touch-icon.png'],
          globIgnores: ['**/assets/aistudio/**'],
          runtimeCaching: [
            {
              urlPattern: /\/assets\/(?!aistudio\/).*\.(?:webp|png|jpg|jpeg|svg)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'smh-tenant-images-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 12,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 16,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      // Serve & copy root config.json files so editing root config.json updates the app directly
      {
        name: 'sync-root-config-files',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const rawUrl = req.url || '';
            const [rawPath, rawQuery = ''] = rawUrl.split('?');
            if (rawQuery.includes('import') || rawQuery.includes('raw')) {
              next();
              return;
            }
            const urlPath = rawPath.replace(/^\//, '');
            if (rootConfigFiles.includes(urlPath)) {
              const fullPath = path.resolve(__dirname, urlPath);
              if (fs.existsSync(fullPath)) {
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.setHeader('Cache-Control', 'no-cache');
                fs.createReadStream(fullPath).pipe(res);
                return;
              }
            }
            next();
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
          // Keep original source attachments in public/assets/aistudio, exclude unused 2.66MB from production dist/
          const unusedDistMedia = path.resolve(distDir, 'assets', 'aistudio');
          if (fs.existsSync(unusedDistMedia)) {
            fs.rmSync(unusedDistMedia, { recursive: true, force: true });
          }
          rootConfigFiles.forEach((file) => {
            const srcFile = path.resolve(__dirname, file);
            const destFile = path.resolve(distDir, file);
            if (fs.existsSync(srcFile) && fs.existsSync(distDir)) {
              fs.copyFileSync(srcFile, destFile);
            }
          });
        },
      },
    ],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
