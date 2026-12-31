import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    fileParallelism: false,
    testTimeout: 15000,
    hookTimeout: 15000,
    env: {
      NODE_ENV: 'test',
      AUTH_RATE_LIMIT_MAX: '500',
      RATE_LIMIT_MAX: '5000',
    },
  },
});
