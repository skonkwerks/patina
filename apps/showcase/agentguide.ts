import { readdirSync, readFileSync } from 'node:fs';

import type { Plugin } from 'vite';

import {
  componentReference,
  functionsReference,
  llmsText,
  pageGuide,
  themesGuide,
} from './src/lib/agentguide.js';
import { readApi } from './src/lib/apireference.js';
import { catalog, notInGallery } from './src/lib/catalog.js';
import { galleryGroups } from './src/lib/gallery.js';

const PAGES = new URL('src/pages/', import.meta.url);
const PACKAGE = new URL('../../packages/patina/', import.meta.url);

/** The package's modules, by their paths from its `src/`, without its stories and specs. */
const packageSources = () => {
  const root = new URL('src/', PACKAGE);
  return new Map(
    readdirSync(root, { recursive: true, encoding: 'utf8' })
      .map((path) => path.replaceAll('\\', '/'))
      .filter(
        (path) =>
          /\.tsx?$/.test(path) && !/\.(?:stories|spec|testing)\./.test(path),
      )
      .sort()
      .map((path) => [path, readFileSync(new URL(path, root), 'utf8')]),
  );
};

/** The files a coding agent reads, by their path on the site, made from the site's own source. */
export const agentGuideFiles = (): ReadonlyMap<string, string> => {
  const api = readApi(packageSources());
  const readme = readFileSync(new URL('README.md', PACKAGE), 'utf8');
  const stylesheet = readFileSync(new URL('patina.css', PACKAGE), 'utf8');
  return new Map([
    ['llms.txt', llmsText(galleryGroups, catalog, notInGallery, api)],
    ['guide.md', readme],
    ['themes.md', themesGuide(readme, stylesheet)],
    ['reference/functions.md', functionsReference(api)],
    ...[...catalog, ...notInGallery.map((name) => ({ name }))].map(
      (entry): [string, string] => [
        `reference/${entry.name}.md`,
        componentReference(api, entry),
      ],
    ),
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
};

/**
 * Publishes the site for coding agents: `/llms.txt`, the package's guide, its themes, each gallery page
 * in Markdown, and a reference for each component. They are files of the build, which the host serves before it falls back to the app; the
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
