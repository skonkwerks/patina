import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, waitFor } from 'storybook/test';

import { Link } from '../link/index.js';
import { Popover } from '../popover/index.js';
import { PreviewTrigger } from './index.js';

const meta = {
  title: 'Aria/PreviewTrigger',
  component: PreviewTrigger,
  args: {
    delay: 0,
    closeDelay: 0,
    children: (
      <>
        <Link href='#contoso'>Contoso</Link>
        <Popover aria-label='Contoso' className='w-64 p-4 text-sm'>
          <p>A customer since 2019, with 12 open orders.</p>
          <Link href='#orders'>Open orders</Link>
        </Popover>
      </>
    ),
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof PreviewTrigger>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The pointer opens the preview over the link. */
export const Default: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    // A mouse has moved over the page before it reaches the link; React Aria waits for that.
    await userEvent.hover(canvasElement);
    await userEvent.hover(canvas.getByRole('link', { name: 'Contoso' }));
    const orders = await screen.findByRole('link', { name: 'Open orders' });
    await expect(orders).toBeVisible();
  },
};

/** The keyboard focus opens the preview, Tab moves into it, and Escape returns to the link. */
export const WithTheKeyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const link = canvas.getByRole('link', { name: 'Contoso' });
    await expect(link).toHaveFocus();
    const orders = await screen.findByRole('link', { name: 'Open orders' });
    await userEvent.tab();
    await expect(orders).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(link).toHaveFocus());
    await expect(
      screen.queryByRole('link', { name: 'Open orders' }),
    ).toBeNull();
  },
};
