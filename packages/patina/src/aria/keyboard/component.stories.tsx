import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen } from 'storybook/test';

import { Button } from '../button/index.js';
import { Menu, MenuItem, MenuTrigger } from '../menu/index.js';
import { Keyboard } from './index.js';

const meta = {
  title: 'Aria/Keyboard',
  component: Keyboard,
  args: { children: 'Esc' },
} satisfies Meta<typeof Keyboard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Esc').tagName).toBe('KBD');
  },
};

/** One key each, in a sentence. */
export const InText: Story = {
  render: () => (
    <p className='text-sm'>
      Press <Keyboard>Ctrl</Keyboard> <Keyboard>K</Keyboard> to search.
    </p>
  ),
};

/** In a menu item, the shortcut describes the item and is not part of its name. */
export const InAMenu: Story = {
  render: () => (
    <MenuTrigger>
      <Button>Edit</Button>
      <Menu>
        <MenuItem id='copy' textValue='Copy'>
          Copy
          <Keyboard className='ms-auto'>Ctrl+C</Keyboard>
        </MenuItem>
        <MenuItem id='paste' textValue='Paste'>
          Paste
          <Keyboard className='ms-auto'>Ctrl+V</Keyboard>
        </MenuItem>
      </Menu>
    </MenuTrigger>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));
    const item = await screen.findByRole('menuitem', { name: /Copy/ });
    await expect(item).toHaveAccessibleDescription('Ctrl+C');
  },
};
