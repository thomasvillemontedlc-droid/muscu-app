import { readdirSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Illustrations à garder pour le hors-ligne, téléchargées une par une après
// l'ouverture (src/lib/offline.js).
const offlineImages = ['camp', 'exercices', 'mouvements'].flatMap((dir) =>
  readdirSync(`public/${dir}`)
    .filter((file) => /\.(webp|png|svg)$/.test(file))
    .map((file) => `${dir}/${file}`),
)

// base: './' -> chemins relatifs dans le build, pour pouvoir déployer l'app
// sous n'importe quel sous-dossier (GitHub Pages, etc.) sans reconfigurer.
export default defineConfig({
  base: './',
  define: { __OFFLINE_IMAGES__: JSON.stringify(offlineImages) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png'],
      manifest: {
        name: 'Muscu',
        short_name: 'Muscu',
        description: 'Suivi de séances de musculation, hors-ligne',
        start_url: '.',
        display: 'standalone',
        background_color: '#0a0a0b',
        theme_color: '#0a0a0b',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // L'app elle-même, légère : gardée d'un bloc dès la première visite.
        globPatterns: ['**/*.{js,css,html,ico,woff2}', 'icons/*.png'],
        cleanupOutdatedCaches: true,
        // Les illustrations : lues dans le cache, puis rafraîchies en fond (une
        // image provisoire remplacée finit par arriver sans rien vider).
        runtimeCaching: [
          {
            urlPattern: /\/(camp|exercices|mouvements)\/[^/]+\.(webp|png|svg)$/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'images', cacheableResponse: { statuses: [200] } },
          },
        ],
      },
      // permet de tester le service worker / mode hors-ligne avec `npm run dev`
      devOptions: {
        enabled: true,
      },
    }),
  ],
})
