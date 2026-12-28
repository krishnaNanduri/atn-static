import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Root base works directly with custom domain ateamnest.com on GitHub Pages
  base: '/',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
