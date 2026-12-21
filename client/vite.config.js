import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // The browser only ever talks to this origin; requests to /api are forwarded to the
  // Express server. That keeps the refresh cookie first-party and avoids CORS in development.
  const apiProxy = {
    '/api': { target: env.DEV_API_TARGET || 'http://localhost:4000', changeOrigin: true },
  };

  return {
    plugins: [react()],
    resolve: {
      // `@/lib/format` instead of `../../../lib/format`
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: { port: 5173, proxy: apiProxy },
    // `npm run preview` serves the production build locally, with the same forwarding.
    preview: { port: 4173, proxy: apiProxy },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/setup.js',
    },
  };
});
