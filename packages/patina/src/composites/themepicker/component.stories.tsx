import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import { BUILT_IN_THEMES, type ThemeOption, ThemePicker } from './index.js';

/** A picker over `themes`, holding the theme in use in state, which starts at the first. */
const Picker = ({ themes }: { themes: readonly ThemeOption[] }) => {
  const [theme, setTheme] = useState(themes[0]?.id ?? '');
  return (
    <ThemePicker
      aria-label='Color theme'
      themes={themes}
      theme={theme}
      onThemeChange={setTheme}
    />
  );
};

const meta = {
  title: 'Composites/ThemePicker',
  component: Picker,
  args: { themes: BUILT_IN_THEMES },
} satisfies Meta<typeof Picker>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The built-in themes: the button opens a menu of them with the one in use checked, and the
 * button's description says it in words. Choosing one makes it the theme in use.
 */
export const BuiltInThemes: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const button = canvas.getByRole('button', { name: 'Color theme' });
    await expect(button).toHaveAccessibleDescription('Patina');
    await userEvent.click(button);
    const items = await page.findAllByRole('menuitemradio');
    await expect(items.map((item) => item.textContent)).toEqual(
      BUILT_IN_THEMES.map((theme) => theme.name),
    );
    await expect(
      page.getByRole('menuitemradio', { name: 'Patina' }),
    ).toBeChecked();
    await userEvent.click(page.getByRole('menuitemradio', { name: 'Nord' }));
    await waitFor(async () => {
      await expect(button).toHaveAccessibleDescription('Nord');
    });
  },
};

/** An app's own list, without Patina's: the menu offers exactly the app's themes. */
export const AppsOwnThemes: Story = {
  args: {
    themes: [
      { id: 'acme', name: 'Acme' },
      { id: 'acme-night', name: 'Acme Night' },
    ],
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Color theme' }));
    const items = await page.findAllByRole('menuitemradio');
    await expect(items.map((item) => item.textContent)).toEqual([
      'Acme',
      'Acme Night',
    ]);
  },
};
