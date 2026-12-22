import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Deployed to GitHub Pages at https://<user>.github.io/mia_xexe/
export default defineConfig({
  base: '/mia_xexe/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'miaxexe',
        short_name: 'miaxexe',
        description: 'A private app for just the two of us',
        start_url: '/mia_xexe/',
        scope: '/mia_xexe/',
        display: 'standalone',
        background_color: '#FFF5F8',
        theme_color: '#FF6FA5',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
})
