import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import seo from './seo.js'
import { SITE_URL } from './src/content.js'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // The finished site may live in a folder of its address, as it does on GitHub Pages.
  base: command === 'build' && SITE_URL ? `${new URL(SITE_URL).pathname.replace(/\/+$/, '')}/` : '/',
  plugins: [react(), seo()],
}))
