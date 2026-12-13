import { defineConfig } from 'vite';

export default defineConfig({
  base: '/neon-dash-3d/',
  server: { port: 5173, open: false },
  build: { target: 'es2022', chunkSizeWarningLimit: 1000 },
});
