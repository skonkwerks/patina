import js from '@eslint/js';
import comments from '@eslint-community/eslint-plugin-eslint-comments';
import prettier from 'eslint-config-prettier';
import importPlugin from 'eslint-plugin-import-x';
import reactDom from 'eslint-plugin-react-dom';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import reactX from 'eslint-plugin-react-x';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/*
 * The full ESLint pass (`pnpm lint:es`); oxlint (`pnpm lint`) is the fast pass. Warnings fail the run
 * (`--max-warnings=0`). The shared lint rules
 * for a React project, without the application-only ones (TanStack, i18n), plus the aria package's
 * import rule.
 */

/** Import groups: side effects, Node built-ins, packages, workspace packages, relative paths. */
export const importSortGroups = [
  ['^\\u0000'],
  ['^node:'],
  ['^@?\\w'],
  ['^@skonkwerks/'],
  ['^\\.'],
];

/** Paths lint never touches. */
export const ignores = [
  '**/{node_modules,dist,build,storybook-static,.next}/**',
  // Written by Next.js.
  '**/next-env.d.ts',
  // Written by the router's Vite plugin, never by hand.
  '**/*.gen.ts',
  '.sessions/**',
  '.documents/**',
  '.scratch/**',
  '.claude/**',
];

/** Import patterns that reach into another workspace's source (by package name or by a relative path). A workspace's own `./src` is not matched. */
const crossWorkspaceSource = [
  '@skonkwerks/*/src/**',
  '**/packages/*/src/**',
  '**/apps/*/src/**',
];

/** ARIA widget roles that React Aria Components implement; on a plain element they mean a hand-rolled control. */
const handRolledRoles = [
  'button',
  'link',
  'listbox',
  'option',
  'grid',
  'gridcell',
  'row',
  'rowgroup',
  'rowheader',
  'columnheader',
  'treegrid',
  'tree',
  'treeitem',
  'menu',
  'menubar',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'tab',
  'tablist',
  'tabpanel',
  'combobox',
  'slider',
  'spinbutton',
  'switch',
  'checkbox',
  'radio',
  'radiogroup',
  'dialog',
  'alertdialog',
  'tooltip',
  'progressbar',
  'meter',
  'searchbox',
  'textbox',
  'separator',
];

const noReactFC = {
  name: 'react',
  importNames: ['FC', 'FunctionComponent', 'VFC', 'VoidFunctionComponent'],
  message:
    'Type the props explicitly instead of using React.FC or FunctionComponent.',
};

const patinaSrc = './packages/patina/src';

/**
 * The package's tiers as import zones: for each tier, the folders it may not import from. A core
 * family is any folder at the root of src/ other than internal/, aria/ and composites/.
 * @type {{ target: string | string[], from: string | string[], except?: string[], message: string }[]}
 */
const tierZones = [
  {
    target: `${patinaSrc}/internal`,
    from: patinaSrc,
    except: ['./internal'],
    message: 'internal/ imports only internal/.',
  },
  {
    target: [`${patinaSrc}/!(internal|aria|composites)/**`],
    from: [`${patinaSrc}/aria`, `${patinaSrc}/composites`],
    message: 'A core component imports only internal/ and other core families.',
  },
  {
    target: `${patinaSrc}/aria`,
    from: `${patinaSrc}/composites`,
    message: 'A React Aria wrapper never imports a composite.',
  },
];

/** Every plugin a React workspace's rules (and so a suppression) can name; the autofix configuration registers them too. */
export const reactPlugins = {
  '@eslint-community/eslint-comments': comments,
  'import-x': importPlugin,
  'simple-import-sort': simpleImportSort,
  'react-hooks': reactHooks,
  'react-refresh': reactRefresh,
  'react-x': reactX,
  'react-dom': reactDom,
};

/**
 * The package's dependency rule: a file imports React, React DOM, React Aria Components, Tabler
 * icons, Motion, tailwind-variants, Immer and the package's own files, and nothing else. `extra` adds the packages one kind of file may also use.
 * @param {string[]} extra
 * @returns {import('eslint').Linter.RuleEntry}
 */
const ariaImports = (extra = []) => {
  const allowed = [
    'react',
    'react-dom',
    'react-aria-components',
    'react-aria',
    'tailwind-variants',
    '@tabler/icons-react',
    'motion',
    'immer',
    'd3-scale',
    'd3-shape',
    '@internationalized/date',
    ...extra,
  ];
  return [
    'error',
    {
      patterns: [
        {
          group: crossWorkspaceSource,
          message: "A workspace never reaches into another workspace's source.",
        },
        {
          // Any package other than these; relative imports stay inside the package.
          regex: `^(?!\\.)(?!(${allowed.map((name) => name.replace('/', '\\/')).join('|')})(/.*)?$)`,
          message:
            '@skonkwerks/patina imports only React, React DOM, React Aria Components, React Aria, tailwind-variants, Tabler icons, Motion, Immer, d3-scale, d3-shape, @internationalized/date and its own files. See CONTRIBUTING.md.',
        },
      ],
      paths: [noReactFC],
    },
  ];
};

/** A conditional spread, in an object, a list, a call, or a component's props. */
const conditionalSpread = String.raw`:matches(SpreadElement, JSXSpreadAttribute):has(> ConditionalExpression)`;

/**
 * A relative specifier with no extension, a directory's included (`.`, `..`, `./`, `./foo/`); a name
 * holding a dot reads as having one and is left to review.
 */
const extensionless = String.raw`[source.value=/^\.{1,2}(\/(.*\/)?([^./]*|\.{1,2}))?$/]`;

/**
 * The `no-restricted-syntax` selectors, one list that every block setting the rule includes: in a flat
 * configuration a later block's options for a rule replace an earlier block's for the same files.
 */
const restrictedSyntax = [
  {
    selector: 'FunctionDeclaration',
    message: 'Use arrow functions or const function expressions instead.',
  },
  {
    selector: 'TSEnumDeclaration',
    message: 'Use a string literal union instead of an enum.',
  },
  {
    selector:
      'TSInterfaceDeclaration:not(TSModuleDeclaration TSInterfaceDeclaration)',
    message: 'Use a type alias; an interface is only for module augmentation.',
  },
  {
    // React Aria first: an interactive widget role on a plain element is a hand-rolled control.
    // A component (a capitalized name, such as React Aria's `Dialog`, whose `role` prop takes
    // `alertdialog`) is not a plain element; a plain element under a member name (`motion.div`) is.
    selector: `JSXOpeningElement:not([name.type='JSXIdentifier'][name.name=/^[A-Z]/]) > JSXAttribute[name.name='role'][value.value=/^(${handRolledRoles.join('|')})$/]`,
    message:
      "Use the React Aria component for this control; a hand-rolled control needs the owner's approval.",
  },
  {
    // An object built under conditions takes at most two conditional spreads.
    selector: `${conditionalSpread} ~ ${conditionalSpread} ~ ${conditionalSpread}`,
    message:
      "At most two conditional spreads in one object, list, call, or set of props: give a prop its own value, list a list's parts and filter out the absent ones, or build an object with Immer's produce.",
  },
  {
    selector: String.raw`:matches(SpreadElement, JSXSpreadAttribute):has(> LogicalExpression[operator=/^(&&|\|\|)$/])`,
    message:
      'Do not spread an && or || expression: give the value its own condition.',
  },
  ...[
    'ImportDeclaration',
    'ExportNamedDeclaration',
    'ExportAllDeclaration',
    'ImportExpression',
  ].map((node) => ({
    // A relative import names the file that runs.
    selector: `${node}${extensionless}`,
    message:
      'A relative import names the file it loads, extension included (.js for a TypeScript module).',
  })),
];

/** The rules every file holds, the root's scripts included. */
/** @type {import('eslint').Linter.RulesRecord} */
const baseRules = {
  // First, so that the rules below win over the formatting rules eslint-config-prettier turns off.
  ...prettier.rules,
  '@typescript-eslint/no-unused-vars': [
    'error',
    {
      vars: 'all',
      args: 'after-used',
      argsIgnorePattern: '^_',
      varsIgnorePattern: '^_',
      destructuredArrayIgnorePattern: '^_',
      caughtErrorsIgnorePattern: '^_',
    },
  ],
  // No casts; `as const` is not an assertion under this rule.
  '@typescript-eslint/consistent-type-assertions': [
    'error',
    { assertionStyle: 'never' },
  ],
  '@typescript-eslint/consistent-type-imports': [
    'error',
    { prefer: 'type-imports', disallowTypeAnnotations: false },
  ],
  'import-x/no-duplicates': 'error',
  // A relative import names the .js file the build writes (./component.js for component.tsx),
  // never the .ts or .tsx source, type-only imports and exports included; the repository defines
  // no path aliases. With checkTypeImports set, import-x reads the extensions only from `pattern`.
  'import-x/extensions': [
    'error',
    'ignorePackages',
    {
      checkTypeImports: true,
      pattern: { ts: 'never', tsx: 'never', js: 'always', jsx: 'always' },
    },
  ],
  // A `virtual:` module is made by a Vite plugin, so there is no file to find; its type declaration
  // is what checks it.
  'import-x/no-unresolved': ['error', { ignore: ['^virtual:'] }],
  'no-restricted-imports': [
    'error',
    { patterns: crossWorkspaceSource, paths: [noReactFC] },
  ],
  // A suppression says why, after `--`.
  '@eslint-community/eslint-comments/require-description': 'error',
  curly: ['error', 'all'],
  'prefer-arrow-callback': ['error', { allowNamedFunctions: false }],
  'no-console': ['error', { allow: ['warn', 'error'] }],
  // A workspace imports another by its package name, never by a relative path into it.
  'import-x/no-relative-packages': 'error',
  'no-restricted-syntax': ['error', ...restrictedSyntax],
  'simple-import-sort/imports': ['error', { groups: importSortGroups }],
  'simple-import-sort/exports': 'error',
};

/** The React workspaces' rules on top of the base. */
/** @type {import('eslint').Linter.RulesRecord} */
const rules = {
  ...baseRules,
  ...reactHooks.configs.recommended.rules,
  ...reactX.configs['recommended-typescript'].rules,
  ...reactDom.configs.recommended.rules,
  'react-refresh/only-export-components': [
    'error',
    { allowConstantExport: true },
  ],
  // Enforced together with noUncheckedIndexedAccess, which every React workspace's tsconfig sets.
  '@typescript-eslint/no-unnecessary-condition': 'error',
};

/**
 * The configuration for one workspace directory, typed by its own tsconfig.json.
 * @param {string} name - The workspace directory, relative to the repository root.
 * @param {string[]} [files] - Globs inside it, when not every TypeScript file.
 * @returns {import('typescript-eslint').ConfigWithExtends[]}
 */
const workspace = (name, files = [`${name}/**/*.{ts,tsx}`]) => [
  {
    files,
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked,
    ],
    languageOptions: {
      ecmaVersion: 'latest',
      globals: globals.browser,
      parser: tseslint.parser,
      parserOptions: {
        project: `./${name}/tsconfig.json`,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: reactPlugins,
    settings: {
      // import-x builds its dependency graph only from files with these extensions; without them,
      // rules that follow imports (no-cycle) see no TypeScript file at all.
      'import-x/extensions': ['.ts', '.tsx'],
      'import-x/resolver': {
        typescript: {
          project: `./${name}/tsconfig.json`,
          alwaysTryTypes: true,
        },
        node: { extensions: ['.ts', '.tsx', '.js', '.jsx'] },
      },
    },
    rules,
  },
];

export default tseslint.config([
  { ignores },

  ...workspace('packages/patina'),
  ...workspace('apps/storybook', [
    'apps/storybook/.storybook/*.{ts,tsx}',
    'apps/storybook/hydration/*.{ts,tsx}',
    'apps/storybook/vitest.config.ts',
  ]),
  ...workspace('apps/showcase'),
  ...workspace('apps/nextjs'),

  // Next.js reads its settings from a page's other exports, and its bundler does not find a .tsx file
  // by the name of the .js file a build would write, so imports there have no extension.
  {
    files: ['apps/nextjs/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
      'no-restricted-syntax': [
        'error',
        ...restrictedSyntax.filter(
          ({ selector }) => !selector.endsWith(extensionless),
        ),
      ],
      'import-x/extensions': [
        'error',
        'ignorePackages',
        { ts: 'never', tsx: 'never' },
      ],
    },
  },

  // The showcase's lib/ is pure (react/structure.md, "Purity and effects"): no browser globals, no
  // import from the rest of src/, and only type imports of React, its libraries, TanStack and Patina.
  // lib/storage.ts is the one sanctioned exception.
  {
    files: ['apps/showcase/src/lib/**/*.ts'],
    ignores: [
      'apps/showcase/src/lib/storage.ts',
      'apps/showcase/src/lib/**/*.spec.ts',
    ],
    rules: {
      'no-restricted-globals': [
        'error',
        ...[
          'window',
          'document',
          'navigator',
          'localStorage',
          'sessionStorage',
          'fetch',
          'globalThis',
          'location',
          'history',
          'matchMedia',
        ].map((name) => ({
          name,
          message: 'lib/ is pure; move this access to a hook or the caller.',
        })),
      ],
      'import-x/no-restricted-paths': [
        'error',
        {
          basePath: import.meta.dirname,
          zones: [
            {
              target: './apps/showcase/src/lib',
              from: './apps/showcase/src',
              except: ['./lib'],
              message: 'lib/ is pure; it imports only other lib/ modules.',
            },
          ],
        },
      ],
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react/*',
                'react-*',
                'react-*/*',
                '@tanstack/*',
                'motion',
                'motion/*',
                '@tabler/*',
                '@skonkwerks/patina',
              ],
              allowTypeImports: true,
              message:
                'lib/ is pure; only type imports of React, its libraries, TanStack and Patina are allowed.',
            },
          ],
        },
      ],
    },
  },

  // The root's scripts and configuration, which Node runs as they are written: the same base rules
  // as a workspace's code, typed through their JSDoc by the root tsconfig.json (`checkJs`).
  {
    files: ['*.mjs', 'scripts/**/*.mjs'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked,
    ],
    languageOptions: {
      ecmaVersion: 'latest',
      globals: globals.node,
      parser: tseslint.parser,
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      '@eslint-community/eslint-comments': comments,
      'import-x': importPlugin,
      'simple-import-sort': simpleImportSort,
    },
    settings: {
      'import-x/resolver': {
        typescript: { project: './tsconfig.json', alwaysTryTypes: true },
        node: { extensions: ['.ts', '.tsx', '.js', '.jsx', '.mjs'] },
      },
    },
    // Scripts report to the terminal: the console is their output.
    rules: { ...baseRules, 'no-console': 'off' },
  },

  // The aria hard rule (CONTRIBUTING.md#the-hard-rule-no-outside-dependencies).
  {
    files: ['packages/patina/src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ariaImports(),
      // The tiers (CONTRIBUTING.md#layout): internal/ imports only internal/; a core family
      // at the root of src/ adds the other core families; aria/ adds aria/; composites/ may import
      // anything in the package. A tier never reaches up into one above it.
      'import-x/no-restricted-paths': ['error', { zones: tierZones }],
      'import-x/no-cycle': 'error',
    },
  },
  // A React Aria wrapper exports its `{component}Styles` beside it, so an app can extend the look
  // without forking it; every other component keeps its styles in its family's styles.ts.
  {
    files: ['packages/patina/src/aria/**/*.{ts,tsx}'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  // Specs are not shipped to apps; they may also use Vitest.
  {
    files: ['packages/patina/src/**/*.spec.ts'],
    rules: { 'no-restricted-imports': ariaImports(['vitest']) },
  },
  // Stories are not shipped to apps; they may also use Storybook's types.
  {
    files: ['packages/patina/src/**/*.stories.tsx'],
    rules: {
      'no-restricted-imports': ariaImports([
        '@storybook/react-vite',
        'storybook',
      ]),
      // A story file exports its stories and its meta, which is what Storybook expects.
      'react-refresh/only-export-components': 'off',
      // A story documents composition, so it may show any tier's components together.
      'import-x/no-restricted-paths': 'off',
    },
  },
  // Test files relax `any`, the unsafe family, and `require-await`, as in oxlint; the no-cast rule
  // still applies.
  {
    files: ['**/*.spec.ts', '**/*.spec.tsx', '**/*.test.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/require-await': 'off',
    },
  },
]);
