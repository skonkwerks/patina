import { defineConfig } from 'vitest/config';

// The specs test the pure modules (lib/, the reducers, and helpers beside their pages), in Node,
// with no DOM.
export default defineConfig({
  test: { include: ['src/**/*.spec.ts'], environment: 'node' },
});
