// Writes the one entry of @skonkwerks/patina from its folders, so neither is edited by hand:
// src/index.ts, which re-exports every public component family, and the `exports` map, which
// offers that entry (`.`), the stylesheet, the theme's base (`theme.css`) and each built-in theme
// in themes/ (`themes/nord.css`), and nothing else. An app imports everything from
// `@skonkwerks/patina`, as it imports React Aria Components from `react-aria-components`, and never
// sees how the package is laid out; a path into the package is refused by the map. The entry points
// at its build in dist/ (`pnpm build`), declarations first: the package ships the compiled
// JavaScript and its type definitions, never the source files (the source maps carry their text,
// for debugging).
// It also writes themes/all.css, which imports every theme in that folder. `--write` updates
// src/index.ts, packages/patina/package.json and themes/all.css (`pnpm exports`); `--check` fails
// when any is stale (`pnpm check`). A family is a folder with an index.ts: at the root of src/
// (a core family), or in aria/ or composites/. A family folder without its index.ts fails the run,
// in either mode, rather than re-exporting a module that would not resolve. internal/ is never
// exported.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const packageDir = path.join(import.meta.dirname, '..', 'packages', 'patina');
const srcDir = path.join(packageDir, 'src');
const packageJsonPath = path.join(packageDir, 'package.json');
const indexPath = path.join(srcDir, 'index.ts');
const TIERS = ['aria', 'composites'];
const NOT_A_FAMILY = new Set(['internal', ...TIERS]);

/**
 * The family folders directly under one folder of src/, as paths relative to src/.
 * @param {string} relative - The folder, relative to src/ ('' for src/ itself).
 * @returns {string[]}
 */
const familiesIn = (relative) =>
  readdirSync(path.join(srcDir, relative), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .filter((entry) => relative !== '' || !NOT_A_FAMILY.has(entry.name))
    .map((entry) => path.posix.join(relative, entry.name));

const [mode] = process.argv.slice(2);
if (mode !== '--write' && mode !== '--check') {
  console.error('usage: node scripts/exports.mjs --write | --check');
  process.exit(2);
}

const families = [...familiesIn(''), ...TIERS.flatMap(familiesIn)];
/**
 * The families by name, so two folders of one name in different tiers fail the run.
 * @type {Map<string, string>}
 */
const byName = new Map();
for (const family of families) {
  const name = path.posix.basename(family);
  if (!existsSync(path.join(srcDir, family, 'index.ts'))) {
    console.error(
      `packages/patina/src/${family} has no index.ts: every family folder needs one, which is its public surface.`,
    );
    process.exit(1);
  }
  if (byName.has(name)) {
    console.error(
      `Two families are named "${name}"; a family's name must be unique.`,
    );
    process.exit(1);
  }
  byName.set(name, family);
}
// In the order of their paths, as ESLint's export sorting keeps them.
const sorted = [...byName.entries()].sort(([, a], [, b]) =>
  a.localeCompare(b, 'en'),
);
const index = `// Written by scripts/exports.mjs (\`pnpm exports\`) from the component families' folders; never
// edited by hand. The package's one entry: every public family, re-exported.
${sorted.map(([, family]) => `export * from './${family}/index.js';`).join('\n')}
`;
// The built-in themes, one stylesheet each, offered by name in the order of their files.
const themes = readdirSync(path.join(packageDir, 'themes'))
  .filter((file) => file.endsWith('.css'))
  .sort((a, b) => a.localeCompare(b, 'en'));
// `themes/all.css`, which imports every other theme there, so a theme file added to the folder is
// offered by both, and none is offered by one alone.
const allThemesPath = path.join(packageDir, 'themes', 'all.css');
const allThemes = `/*
 * Written by scripts/exports.mjs (\`pnpm exports\`) from the theme files in this folder; never
 * edited by hand. Every built-in theme, for an app that lets its people choose: each takes effect
 * under its own \`data-patina-theme\`. An app that offers one imports that theme's file alone.
 */
${themes
  .filter((file) => file !== 'all.css')
  .map((file) => `@import './${file}';`)
  .join('\n')}
`;
const exportsMap = {
  '.': { types: './dist/index.d.ts', default: './dist/index.js' },
  './patina.css': './patina.css',
  './theme.css': './theme.css',
  ...Object.fromEntries(
    themes.map((file) => [`./themes/${file}`, `./themes/${file}`]),
  ),
};

/** @type {unknown} */
const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));
if (
  typeof packageJson !== 'object' ||
  packageJson === null ||
  Array.isArray(packageJson)
) {
  console.error('packages/patina/package.json is not a JSON object.');
  process.exit(1);
}
const current = JSON.stringify(
  'exports' in packageJson ? packageJson.exports : undefined,
);
const expected = JSON.stringify(exportsMap);

const currentIndex = existsSync(indexPath)
  ? readFileSync(indexPath, 'utf8')
  : undefined;
const currentAllThemes = existsSync(allThemesPath)
  ? readFileSync(allThemesPath, 'utf8')
  : undefined;

if (mode === '--check') {
  const stale = [
    current === expected ? undefined : 'packages/patina/package.json "exports"',
    currentIndex === index ? undefined : 'packages/patina/src/index.ts',
    currentAllThemes === allThemes
      ? undefined
      : 'packages/patina/themes/all.css',
  ].filter((file) => file !== undefined);
  if (stale.length > 0) {
    console.error(
      `${stale.join(' and ')} out of date with the component and theme folders: run pnpm exports.`,
    );
    process.exit(1);
  }
} else {
  if (current !== expected) {
    const updated = { ...packageJson, exports: exportsMap };
    writeFileSync(packageJsonPath, `${JSON.stringify(updated, null, 2)}\n`);
    console.log(
      'Wrote the exports map: the entry, the stylesheets and the themes.',
    );
  }
  if (currentAllThemes !== allThemes) {
    writeFileSync(allThemesPath, allThemes);
    console.log('Wrote themes/all.css: every theme in the folder.');
  }
  if (currentIndex !== index) {
    writeFileSync(indexPath, index);
    console.log(`Wrote src/index.ts: ${String(sorted.length)} families.`);
  }
}
