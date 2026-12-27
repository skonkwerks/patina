import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import type { Key } from 'react-aria-components';
import { expect, fn, waitFor, within } from 'storybook/test';

import { MenuItem, MenuSeparator } from '../../aria/menu/index.js';
import { ActionMenu, type ActionMenuProps } from './index.js';

const items = (
  <>
    <MenuItem id='rename'>Rename</MenuItem>
    <MenuItem id='duplicate'>Duplicate</MenuItem>
    <MenuSeparator />
    <MenuItem id='delete' isDestructive>
      Delete
    </MenuItem>
  </>
);

const meta = {
  title: 'Composites/ActionMenu',
  component: ActionMenu,
  args: {
    'aria-label': 'Actions for Invoice 1042',
    onAction: () => undefined,
    children: items,
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof ActionMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every choice `ActionMenuWithChoice` hands on, with the control, so a play can check both. */
const actionsChosen =
  fn<(key: Key, control: HTMLButtonElement | null) => void>();

const ActionMenuWithChoice = (args: ActionMenuProps) => {
  const [chosen, setChosen] = useState<string>();
  return (
    <div className='flex items-center gap-3'>
      <ActionMenu
        {...args}
        onAction={(key, control) => {
          actionsChosen(key, control);
          setChosen(String(key));
        }}
      />
      <span className='text-canvas-foreground-muted text-sm'>
        Chosen: {chosen ?? 'nothing yet'}
      </span>
    </div>
  );
};

/** The vertical dots and the menu they open; the chosen item shows beside them. */
export const Default: Story = {
  render: (args) => <ActionMenuWithChoice {...args} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    actionsChosen.mockClear();
    const control = canvas.getByRole('button', {
      name: 'Actions for Invoice 1042',
    });
    await userEvent.click(control);
    await userEvent.click(
      await page.findByRole('menuitem', { name: 'Duplicate' }),
    );
    await expect(canvas.getByText('Chosen: duplicate')).toBeInTheDocument();
    // The control goes with the choice, for a surface the choice opens to give the focus back to.
    await expect(actionsChosen).toHaveBeenCalledWith('duplicate', control);
    await waitFor(() =>
      expect(page.queryByRole('menu')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(control).toHaveFocus());
  },
};

/** A write started from the menu is running: a spinner replaces the dots and the menu does not open. */
export const Pending: Story = {
  args: { isPending: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const control = canvas.getByRole('button', {
      name: 'Actions for Invoice 1042',
    });
    await userEvent.click(control);
    await userEvent.keyboard('{Enter}');
    await expect(page.queryByRole('menu')).not.toBeInTheDocument();
  },
};

export const Disabled: Story = { args: { isDisabled: true } };
