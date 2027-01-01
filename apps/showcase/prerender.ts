import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { build } from 'vite';

// The build's second step: renders every page of the site in Node and writes each as HTML into
// dist/, so a search engine, a link preview or a visitor without JavaScript reads it. In the
// browser the app then takes the page over (src/main.tsx).
const DIST = new URL('dist/', import.meta.url);
const RENDERER = new URL('node_modules/.prerender/', import.meta.url);

// React, which the renderer imports from node_modules, picks its production build by this.
process.env.NODE_ENV = 'production';

await build({
  root: fileURLToPath(new URL('.', import.meta.url)),
  logLevel: 'warn',
  build: {
    ssr: 'src/prerender.tsx',
    outDir: fileURLToPath(RENDERER),
    emptyOutDir: true,
    copyPublicDir: false,
  },
});

type Renderer = typeof import('./src/prerender.js');
const load = (address: string): Promise<Renderer> => import(address);
const { prerenderSite } = await load(new URL('prerender.js', RENDERER).href);
const files = await prerenderSite(
  readFileSync(new URL('index.html', DIST), 'utf8'),
);
for (const [name, content] of files) {
  const file = new URL(name, DIST);
  mkdirSync(dirname(fileURLToPath(file)), { recursive: true });
  writeFileSync(file, content);
}
process.stdout.write(
  `Wrote ${String(files.size)} files of HTML, sitemap and robots.txt\n`,
);
