import { afterEach, expect, inject } from 'vitest';

import { STORY_THEMES, type StoryTheme } from './themes.js';

declare module 'vitest' {
  export interface ProvidedContext {
    /** The theme this run of the stories is for, given by `vitest.config.ts`. */
    storyTheme: StoryTheme;
  }
}

// Each run checks that every story was drawn in its theme, through a value Vitest gives the run
// (`provide`), apart from the one the preview reads, so a run that is not in its theme fails
// rather than passing in the other. It reads `<html>`, whose class the theme's decorator sets and
// which keeps it after the story ends, so it holds wherever Storybook is in taking the story
// down. So a story never sets its own theme (`themes.themeOverride`): this check fails it in the
// other run. The preview's own `afterEach` holds the `both-modes` tag to what a story draws.
afterEach(() => {
  expect(document.documentElement.classList.contains(STORY_THEMES.dark)).toBe(
    inject('storyTheme') === 'dark',
  );
});
