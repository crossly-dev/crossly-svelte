import { svelte } from '@sveltejs/vite-plugin-svelte';
import { svelteTesting } from '@testing-library/svelte/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [svelte()],
  test: {
    restoreMocks: true,
    unstubGlobals: true,
    projects: [
      {
        extends: true,
        plugins: [svelteTesting()],
        test: { name: 'dom', environment: 'jsdom', include: ['test/**/*.dom.test.ts'] },
      },
      {
        extends: true,
        test: { name: 'ssr', environment: 'node', include: ['test/**/*.ssr.test.ts'] },
      },
    ],
  },
});
