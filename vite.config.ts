import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const API_URL = process.env.API_URL ?? 'http://127.0.0.1:3001';

/** `npm run dev` starts both servers at once. Opening the page before the API is up would show errors. */
const waitForApi: Plugin = {
  name: 'wait-for-api',
  apply: (_config, { command, mode, isPreview }) => command === 'serve' && !isPreview && mode !== 'test' && mode !== 'browser',
  async configureServer({ config }) {
    for (let tries = 0; tries < 60; tries++) {
      if (await fetch(`${API_URL}/health`).then((response) => response.ok, () => false)) return;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    config.logger.warn(`No API at ${API_URL}. Start it with "npm run dev:api".`);
  },
};

export default defineConfig({
  plugins: [react(), waitForApi],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // Same origin in the browser, so the session cookie works as it does in production.
    proxy: { '/api': { target: API_URL, changeOrigin: false } },
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    testTimeout: 15_000,
  },
});
