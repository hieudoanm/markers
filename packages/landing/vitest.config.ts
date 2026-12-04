import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    testTimeout: 30000,
    server: {
      deps: {
        inline: [
          /@codemirror\//,
          /@lezer\//,
          /marked/,
          /d3-force/,
          /d3-dispatch/,
          /d3-quadtree/,
          /d3-timer/,
        ],
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
