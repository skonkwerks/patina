/**
 * The theme's modes, each the class on `<html>` an app sets for it: what Storybook's toolbar
 * switches between, and the modes the story tests run the stories in (`vitest.config.ts`).
 */
export const STORY_THEME_NAMES = ['light', 'dark'] as const;

export type StoryTheme = (typeof STORY_THEME_NAMES)[number];

/** Each mode's class on `<html>`; its type holds the two lists to the same modes. */
export const STORY_THEMES: Readonly<Record<StoryTheme, string>> = {
  light: '',
  dark: 'dark',
};

/**
 * The tag of a story that draws both modes itself, side by side (a contract story that checks a
 * token's contrast in each): it runs in the light run alone, since its own dark half already
 * checks the dark mode, and in the dark run its light half would be dark too.
 */
export const BOTH_MODES_TAG = 'both-modes';
