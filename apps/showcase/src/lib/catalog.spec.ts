import { existsSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { readPackageApi } from '../../agentguide.js';
import { catalog, notInGallery } from './catalog.js';
import { sectionId } from './gallery.js';

const PACKAGE_SOURCE = new URL(
  '../../../../packages/patina/src/',
  import.meta.url,
);
const PAGES = new URL('../pages/components/', import.meta.url);

/** A module of the package's source, from its path as an import names it (`./x.js`). */
const sourceOf = (from: URL, specifier: string) => {
  const base = new URL(specifier.replace(/\.js$/, ''), from);
  return ['.tsx', '.ts']
    .map((extension) => new URL(`${base.href}${extension}`))
    .find((candidate) => existsSync(candidate));
};

/**
 * The names of the components a module exports, following its `export *` into the package's own
 * modules: each name that starts with a capital and is not a constant in capitals.
 */
const componentsOf = (module: URL, seen = new Set<string>()): string[] => {
  if (seen.has(module.href)) {
    return [];
  }
  seen.add(module.href);
  const text = readFileSync(module, 'utf8');
  const declared = [
    ...text.matchAll(/^export (?:const|function) ([A-Z]\w*)/gm),
  ].map((match) => match[1] ?? '');
  const reexported = [
    ...text.matchAll(/^export \{([^}]*)\}(?: from '[^']+')?/gm),
  ].flatMap((match) =>
    (match[1] ?? '')
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part !== '' && !part.startsWith('type '))
      .map((part) => part.split(/\s+as\s+/).at(-1) ?? ''),
  );
  const followed = [...text.matchAll(/^export \* from '(\.[^']+)'/gm)].flatMap(
    (match) => {
      const target = sourceOf(module, match[1] ?? '');
      return target === undefined ? [] : componentsOf(target, seen);
    },
  );
  return [...declared, ...reexported, ...followed].filter(
    (name) => /^[A-Z]/.test(name) && !/^[A-Z0-9_]+$/.test(name),
  );
};

/** Every component the package exports, from its one entry. */
const exported = new Set(componentsOf(new URL('index.ts', PACKAGE_SOURCE)));

/** Every name the catalog lists: its entries, their parts, and the ones not in the gallery. */
const listed = [
  ...catalog.flatMap((entry) => [entry.name, ...(entry.parts ?? [])]),
  ...notInGallery,
];

/** The titles of a gallery page's sections, as its `Example`s give them. */
const sectionsOf = (page: string) => {
  const file = new URL(
    `${page.replace('/components/', '')}/component.tsx`,
    PAGES,
  );
  return [
    ...readFileSync(file, 'utf8').matchAll(/<Example\b[^>]*?title='([^']*)'/gs),
  ].map((match) => match[1] ?? '');
};

describe('the catalog', () => {
  it('reads the package: more than a hundred components, Avatar among them', () => {
    expect(exported.size).toBeGreaterThan(100);
    expect(exported.has('Avatar')).toBe(true);
    expect(exported.has('DEFAULT_TOAST_TIMEOUT_MS')).toBe(false);
  });

  it('lists every component the package exports, or says the gallery does not show it yet', () => {
    expect([...exported].filter((name) => !listed.includes(name))).toEqual([]);
  });

  it('lists only components and hooks the package exports, each once', () => {
    const hooks = [...readPackageApi().exported].filter((name) =>
      /^use[A-Z]/.test(name),
    );
    expect(
      listed.filter((name) => !exported.has(name) && !hooks.includes(name)),
    ).toEqual([]);
    expect(listed.filter((name, at) => listed.indexOf(name) !== at)).toEqual(
      [],
    );
  });

  it('names a section that is on its gallery page', () => {
    const missing = catalog
      .filter((entry) => entry.section !== undefined)
      .filter((entry) => !sectionsOf(entry.page).includes(entry.section ?? ''))
      .map(
        (entry) =>
          `${entry.name}: ${entry.page} has no "${entry.section ?? ''}"`,
      );
    expect(missing).toEqual([]);
  });

  it('gives each section of a page its own id, so a link finds one', () => {
    for (const page of new Set(catalog.map((entry) => entry.page))) {
      if (page === '/tracker') {
        continue;
      }
      const ids = sectionsOf(page).map(sectionId);
      expect(new Set(ids).size, page).toBe(ids.length);
    }
  });
});
