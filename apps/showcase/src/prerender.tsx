import { text } from 'node:stream/consumers';

import { createMemoryHistory } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';

import { PAGE_PATHS, pageDocument, ROBOTS, sitemap } from './lib/pagehead.js';
import { createSiteRouter } from './router.js';
import { Site } from './site.js';

// What the visitor's browser has stored, which for a page made in the build is nothing. Node's own
// is there or not by its version, and would keep one page's choices for the next.
const nothingStored: Storage = {
  length: 0,
  clear: () => undefined,
  getItem: () => null,
  key: () => null,
  removeItem: () => undefined,
  setItem: () => undefined,
};
for (const name of ['localStorage', 'sessionStorage']) {
  Object.defineProperty(globalThis, name, { value: nothingStored });
}

/** The page at `path` as HTML. Anything that fails to render fails the build. */
const renderPage = async (path: string): Promise<string> => {
  const router = createSiteRouter(
    createMemoryHistory({ initialEntries: [path] }),
  );
  await router.load();
  const failures: unknown[] = [];
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <Site router={router} />
    </StrictMode>,
    {
      // React otherwise sends a long page's later parts hidden, for a script to put in place.
      progressiveChunkSize: Number.POSITIVE_INFINITY,
      onError: (error) => {
        failures.push(error);
      },
    },
  );
  const html = await text(prelude);
  if (failures.length > 0) {
    throw new AggregateError(failures, `${path} does not render in the build`);
  }
  return html;
};

/**
 * The site's files for a browser or a crawler that runs no scripts, by their names: each page's
 * HTML (`components/piechart.html`, which the host serves at `/components/piechart`), the page for
 * an address that has none, the sitemap and `robots.txt`. `template` is the built `index.html`.
 */
export const prerenderSite = async (
  template: string,
): Promise<ReadonlyMap<string, string>> => {
  const files = new Map([
    ['robots.txt', ROBOTS],
    ['sitemap.xml', sitemap()],
  ]);
  for (const path of [...PAGE_PATHS, '/404']) {
    files.set(
      path === '/' ? 'index.html' : `${path.slice(1)}.html`,
      pageDocument(template, path, await renderPage(path)),
    );
  }
  return files;
};
