import { fileURLToPath } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import { agentGuide } from './agentguide.js';
import { componentDocsSource } from './componentdocs.js';

export default defineConfig({
  resolve: {
    // Patina's source, as Storybook renders it, so the site needs no build of the package and shows
    // a change at once. Only the entry: its stylesheet resolves through the package as an app's does.
    alias: [
      {
        find: /^@skonkwerks\/patina$/,
        replacement: fileURLToPath(
          new URL('../../packages/patina/src/index.ts', import.meta.url),
        ),
      },
    ],
  },
  plugins: [
    tanstackRouter({
      target: 'react',
      routesDirectory: './src/routes',
      generatedRouteTree: './src/routes.gen.ts',
      quoteStyle: 'single',
      semicolons: true,
      autoCodeSplitting: true,
    }),
    // React's Fast Refresh: an edit redraws in place, keeping the page's state. The router plugin's
    // hot updates rely on it to redraw a route's components.
    react(),
    tailwindcss(),
    agentGuide(),
    componentDocsSource(),
  ],
});
