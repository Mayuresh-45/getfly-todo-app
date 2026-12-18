import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    include: ['src/**/*.test.{js,jsx}'],
    css: false,
    // Pin the timezone so local<->UTC date/time tests are deterministic on any
    // machine. Asia/Kolkata (UTC+05:30) exercises a half-hour offset, which is
    // the strictest case for date-boundary conversions.
    env: { TZ: 'Asia/Kolkata' },
  },
});
