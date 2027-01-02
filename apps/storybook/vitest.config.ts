import path from 'node:path';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import tailwindcss from '@tailwindcss/vite';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

import {
  BOTH_MODES_TAG,
  STORY_THEME_NAMES,
  type StoryTheme,
} from './.storybook/themes.js';
import { BROWSER_ZONE, renderStories } from './hydration/command.js';

/**
 * One run of every story in a theme: Storybook's Vitest addon renders each story in headless
 * Chromium and runs its play function and the a11y addon's axe check, which fails the test on a
 * violation (`a11y: { test: 'error' }` in .storybook/preview.tsx). The theme reaches the preview's
 * theme decorator as `import.meta.env.VITE_STORY_THEME`, and the setup file, which checks after
 * each story that it was drawn in the run's theme, as Vitest's `storyTheme`. The dark run leaves
 * out a story that draws both modes itself.
 */
const storyRun = (theme: StoryTheme) => ({
  extends: true,
  plugins: [
    storybookTest({
      configDir: path.join(import.meta.dirname, '.storybook'),
      tags: {
        include: ['test'],
        exclude: theme === 'light' ? [] : [BOTH_MODES_TAG],
      },
    }),
  ],
  define: { 'import.meta.env.VITE_STORY_THEME': JSON.stringify(theme) },
  test: {
    name: theme === 'light' ? 'storybook' : `storybook (${theme})`,
    provide: { storyTheme: theme },
    setupFiles: [path.join(import.meta.dirname, '.storybook/theme.setup.ts')],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' as const }],
    },
  },
});

/**
 * One run of every story as an app rendered on a server meets it: rendered to HTML in Node, then
 * hydrated in Chromium, in another time zone and another language, where React must find what it
 * renders itself (`hydration/`).
 */
const hydrationRun = {
  extends: true as const,
  plugins: [tailwindcss()],
  test: {
    name: 'hydration',
    include: ['hydration/**/*.spec.tsx'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({
        contextOptions: { locale: 'de-DE', timezoneId: BROWSER_ZONE },
      }),
      commands: { renderStories },
      // What fails here is text, which a picture does not show.
      screenshotFailures: false,
      instances: [{ browser: 'chromium' as const }],
    },
  },
};

/**
 * What the components import, prepared before the first story runs. Left to find them itself, Vite
 * now and then finds one only once stories are running, and then reloads the pages under them, which
 * fails the run. `>` names a dependency of the package's own, which this app cannot resolve by
 * itself.
 */
const COMPONENT_DEPENDENCIES = [
  '@skonkwerks/patina > @internationalized/date',
  '@skonkwerks/patina > d3-scale',
  '@skonkwerks/patina > d3-shape',
  '@skonkwerks/patina > immer',
  '@skonkwerks/patina > tailwind-variants',
  '@tabler/icons-react',
  'motion/react',
  'react-aria',
  'react-aria-components',
];

export default defineConfig({
  // React Aria's own switch for a virtualized list in a test: without it, it takes every list for one
  // in a DOM without layout and draws all its rows, and here a browser lays them out.
  define: { 'process.env.VIRT_ON': JSON.stringify('true') },
  optimizeDeps: { include: COMPONENT_DEPENDENCIES },
  test: {
    projects: [...STORY_THEME_NAMES.map(storyRun), hydrationRun],
  },
});
