import path from 'node:path';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

import {
  BOTH_MODES_TAG,
  STORY_THEME_NAMES,
  type StoryTheme,
} from './.storybook/themes.js';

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

export default defineConfig({
  test: {
    projects: STORY_THEME_NAMES.map(storyRun),
  },
});
