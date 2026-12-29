import './styles.css';

import { withThemeByClassName } from '@storybook/addon-themes';
import type { Preview } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { BOTH_MODES_TAG, STORY_THEMES } from './themes.js';

// The built-in theme every story is drawn and checked in, as an app takes one on <html>; the
// Themes story checks the others' colors against the token contract.
document.documentElement.dataset.patinaTheme = 'catppuccin';

/** Whether the story drew a dark area of its own: a `.dark` scope in the page, its popovers' too. */
const drawsItsOwnDark = () =>
  document.body.querySelector(`.${STORY_THEMES.dark}`) !== null;

const preview: Preview = {
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    // Every story is checked against axe; a violation fails a test run, not only the panel.
    a11y: { test: 'error' },
    backgrounds: { disable: true },
  },
  decorators: [
    // The theme's light and dark modes, as the class on <html> an app would set. The story tests
    // run each story in each mode, but a story that draws both modes itself in the light run
    // alone (vitest.config.ts), and say which here.
    withThemeByClassName({
      themes: STORY_THEMES,
      defaultTheme: import.meta.env.VITE_STORY_THEME ?? 'light',
      parentSelector: 'html',
    }),
  ],
  // A story that draws both modes itself carries `BOTH_MODES_TAG`, which keeps it out of the dark
  // run. These checks hold the tag and the drawing together, after the play, while the story is
  // still mounted: a tagged story draws its dark half as a `.dark` scope of its own, and in the
  // dark run a story that draws one is not tagged, so its light half would be dark too.
  afterEach: async ({ tags }) => {
    if (tags.includes(BOTH_MODES_TAG)) {
      await expect(drawsItsOwnDark(), `tagged ${BOTH_MODES_TAG}`).toBe(true);
    } else if (import.meta.env.VITE_STORY_THEME === 'dark') {
      await expect(drawsItsOwnDark(), `not tagged ${BOTH_MODES_TAG}`).toBe(
        false,
      );
    }
  },
};

export default preview;
