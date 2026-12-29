import { readdirSync, readFileSync } from 'node:fs';

import type { Plugin } from 'vite';

import { llmsText, pageGuide } from './src/lib/agentguide.js';
import { catalog } from './src/lib/catalog.js';
import { galleryGroups } from './src/lib/gallery.js';

const PAGES = new URL('src/pages/', import.meta.url);
const README = new URL('../../packages/patina/README.md', import.meta.url);

/** The files a coding agent reads, by their path on the site, made from the site's own source. */
export const agentGuideFiles = (): ReadonlyMap<string, string> =>
  new Map([
    ['llms.txt', llmsText(galleryGroups, catalog)],
    ['guide.md', readFileSync(README, 'utf8')],
    ...galleryGroups.map((group): [string, string] => {
      const folder = new URL(`.${group.href}/`, PAGES);
      const files = readdirSync(folder)
        .filter((name) => /\.tsx?$/.test(name) && !name.includes('.spec.'))
        .filter((name) => name !== 'component.tsx')
        .map((name) => ({
          name,
          text: readFileSync(new URL(name, folder), 'utf8'),
        }));
      return [
        `${group.href.slice(1)}.md`,
        pageGuide(
          group,
          catalog.filter((entry) => entry.page === group.href),
          readFileSync(new URL('component.tsx', folder), 'utf8'),
          files,
        ),
      ];
    }),
  ]);

/**
 * Publishes the site for coding agents: `/llms.txt`, the package's guide, and each gallery page in
 * Markdown. They are files of the build, which the host serves before it falls back to the app; the
 * dev server makes them anew at each request.
 */
export const agentGuide = (): Plugin => ({
  name: 'patina-agent-guide',
  generateBundle() {
    for (const [fileName, source] of agentGuideFiles()) {
      this.emitFile({ type: 'asset', fileName, source });
    }
  },
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      const path = request.url?.split('?')[0]?.slice(1) ?? '';
      const text = /\.(?:md|txt)$/.test(path)
        ? agentGuideFiles().get(path)
        : undefined;
      if (text === undefined) {
        next();
        return;
      }
      response.setHeader(
        'Content-Type',
        `text/${path.endsWith('.md') ? 'markdown' : 'plain'}; charset=utf-8`,
      );
      response.end(text);
    });
  },
});
