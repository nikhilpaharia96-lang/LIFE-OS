import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'],
      manifest: {
        name: 'NIKHIL PAHARIA — LIFE OS',
        short_name: 'Life OS',
        description: 'Design Your Life. Build Your Future. Own Your Freedom.',
        theme_color: '#14213D',
        background_color: '#14213D',
        display: 'standalone',
        orientation: 'portrait-primary',
        scope: './',
        start_url: './',
        categories: ['productivity', 'lifestyle', 'finance', 'education'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
        shortcuts: [
          { name: 'Growth Planner', short_name: 'Planner', url: './#growth', icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }] },
          { name: 'Tasks', short_name: 'Tasks', url: './#tasks', icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }] },
          { name: 'Finance (INR)', short_name: 'Finance', url: './#finance', icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }] },
          { name: 'openGym Fitness', short_name: 'Gym', url: './#fitness', icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }] }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,webmanifest}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: 'index.html'
      },
      devOptions: { enabled: false }
    })
  ],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          dexie: ['dexie', 'dexie-react-hooks'],
          charts: ['recharts'],
          icons: ['lucide-react']
        }
      }
    }
  }
});
