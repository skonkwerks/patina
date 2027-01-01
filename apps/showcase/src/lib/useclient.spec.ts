import { describe, expect, it } from 'vitest';

import { packageSources } from '../../agentguide.js';

const MARK = "'use client';\n";
const sources = packageSources();

/** What runs in the browser alone: React's own hooks and contexts, and the packages built on them. */
const BROWSER_PACKAGES =
  /^(?:react-aria|react-aria-components|motion|@tabler)(?:\/|$)/;
const CLIENT_CODE =
  /\buse(?:[A-Z]\w*)?(?:<[^(]*>)?\(|\bcreateContext\b|\bexport const use[A-Z]/;

const withoutComments = (text: string) =>
  text.replaceAll(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');

/** The module a relative import names, `a/b.js` for `a/b.ts` or `a/b.tsx`. */
const moduleAt = (from: string, specifier: string) => {
  const base = new URL(specifier, `file:///${from}`).pathname
    .slice(1)
    .replace(/\.js$/, '');
  return [`${base}.ts`, `${base}.tsx`].find((path) => sources.has(path));
};

/** The modules where a name's value comes from, through the entries that pass it on. */
const originsOf = (path: string, name: string): readonly string[] => {
  const text = sources.get(path) ?? '';
  if (!path.endsWith('index.ts')) {
    return new RegExp(`\\bexport (?:const|function|class) ${name}\\b`).test(
      text,
    )
      ? [path]
      : [];
  }
  return [...text.matchAll(/from '(\.[^']+)'/g)].flatMap(
    ([, specifier = '']) => {
      const next = moduleAt(path, specifier);
      return next === undefined ? [] : originsOf(next, name);
    },
  );
};

/** Each value a module takes from elsewhere, with where it is from: its types aside. */
const valuesOf = (text: string) =>
  [
    ...withoutComments(text).matchAll(
      /^(?:import|export)\s+(?!type\b)([^;]*?)\s+from '([^']+)'/gm,
    ),
  ].flatMap(([, names = '', from = '']) =>
    names
      .replaceAll(/[{}]/g, '')
      .split(',')
      .map((name) => name.trim())
      .filter((name) => name !== '' && !name.startsWith('type '))
      .map((name) => ({ name: name.replace(/ as .*$/, ''), from })),
  );

const isMarked = (path: string) => sources.get(path)?.startsWith(MARK) ?? false;

/** Why a module runs in the browser alone, or nothing when a server can run it. */
const browserReasons = (path: string, text: string): readonly string[] => [
  ...(path.endsWith('.tsx') ? ['it has components'] : []),
  ...(CLIENT_CODE.test(withoutComments(text)) ? ['it has hooks'] : []),
  ...valuesOf(text)
    .filter(({ name, from }) =>
      from.startsWith('.')
        ? originsOf(moduleAt(path, from) ?? '', name).some(isMarked)
        : BROWSER_PACKAGES.test(from),
    )
    .map(({ name, from }) => `it imports ${name} from ${from}`),
];

const modules = [...sources].filter(([path]) => !path.endsWith('index.ts'));

// A server component runs an unmarked module on the server, where there are no hooks, and where a
// marked module's exports can be rendered and not called. So a module that imports either is
// marked too, or importing the package fails in a framework that loads all of it. The entries stay
// unmarked: a marked module may not re-export with `export *`.
describe("'use client'", () => {
  it('reads the package', () => {
    expect(modules.length).toBeGreaterThan(300);
  });

  it('marks every module that runs in the browser alone', () => {
    expect(
      modules
        .filter(([path]) => !isMarked(path))
        .flatMap(([path, text]) =>
          browserReasons(path, text).map((reason) => `${path}: ${reason}`),
        ),
    ).toEqual([]);
  });

  it('marks no other, so a server component can call its functions', () => {
    expect(
      modules
        .filter(
          ([path, text]) =>
            isMarked(path) && browserReasons(path, text).length === 0,
        )
        .map(([path]) => path),
    ).toEqual([]);
  });

  it('takes nothing but the package from an entry', () => {
    expect(
      [...sources]
        .filter(
          ([path, text]) =>
            path.endsWith('index.ts') &&
            valuesOf(text).some(({ from }) => !from.startsWith('.')),
        )
        .map(([path]) => path),
    ).toEqual([]);
  });
});
