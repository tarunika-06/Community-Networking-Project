import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Backend target. Defaults to the Spring Boot API on :8080 (SRS spec).
// Override when the backend runs elsewhere, e.g.:
//   VITE_API_PROXY_TARGET=http://localhost:8083 npm run dev
const apiTarget = process.env.VITE_API_PROXY_TARGET || 'http://localhost:8080';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 8081,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: true,
    port: 8081,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
