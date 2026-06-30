import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['lib/**/*.test.ts'],
    exclude: ['tests/e2e/**', 'node_modules/**'],
  },
});
