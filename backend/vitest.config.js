import { defineConfig } from 'vitest/config';

// Backend test configuration.
//
// Runs ONLY against an isolated local test database (`getfly_taskflow_test`).
// `tests/helpers.js` additionally refuses to connect to any database whose
// name does not end in "_test", so the production application database can
// never be touched. Files run sequentially to avoid sharing a single database.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      JWT_SECRET: 'test-only-jwt-secret-value-0123456789abcdef',
      JWT_EXPIRES_IN: '1h',
      TEST_MONGO_URI: 'mongodb://127.0.0.1:27017/getfly_taskflow_test',
    },
    testTimeout: 20000,
    hookTimeout: 20000,
  },
});
