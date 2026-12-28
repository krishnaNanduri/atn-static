import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Relative base works on both github.io/atn-static/ and custom domain ateamnest.com
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
