import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// All /api and /uploads requests are forwarded to the Flask backend.
export default defineConfig({
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1200 },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5001',
      '/uploads': 'http://localhost:5001',
    },
  },
})
