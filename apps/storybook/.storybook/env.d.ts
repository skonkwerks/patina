import type { StoryTheme } from './themes.js';

declare global {
  interface ImportMetaEnv {
    /** The theme a story test runs in (`vitest.config.ts`); none in Storybook itself. */
    readonly VITE_STORY_THEME?: StoryTheme;
  }
}
