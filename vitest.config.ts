// Test config. Server and engine tests run in node; component tests opt in to jsdom with a
// "@vitest-environment jsdom" comment at the top of the file. The PWA and dev-API plugins are not loaded here.
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()], // JSX transform only
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
  },
});
