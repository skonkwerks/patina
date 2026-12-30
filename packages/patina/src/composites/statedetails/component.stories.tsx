import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';

import { Chip } from '../../chip/index.js';
import { nextFrames } from '../../internal/frame.testing.js';
import { drawnBarsFaults } from '../../scrollbars/bars.testing.js';
import { StateDetails } from './index.js';

const meta = {
  title: 'Composites/StateDetails',
  component: StateDetails,
  args: {
    'aria-label': 'Why it failed',
    tone: 'error',
    children:
      'The upload stopped at 62%: the connection closed before the server answered. Try again on a steadier connection.',
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof StateDetails>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Press the icon to read the details; Escape or a press outside closes them. */
export const Default: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const control = canvas.getByRole('button', { name: 'Why it failed' });

    // The keyboard reaches the icon, whose name shows as its tooltip.
    await userEvent.tab();
    await expect(control).toHaveFocus();
    await expect(await page.findByRole('tooltip')).toHaveTextContent(
      'Why it failed',
    );

    // Enter opens the words, and the dialog takes the focus (its ring is CSS `:focus-visible`, which
    // only trusted keyboard input sets, so it is checked by eye, not here); Escape closes them and
    // the focus returns to the icon.
    // React Aria focuses the dialog in an effect after it mounts, which can run after `findByRole`
    // has found it, so the check waits for the focus, as the package's other dialog stories do.
    await userEvent.keyboard('{Enter}');
    const dialog = await page.findByRole('dialog', { name: 'Why it failed' });
    await expect(dialog).toBeVisible();
    await waitFor(async () => {
      await expect(dialog).toHaveFocus();
    });
    await userEvent.keyboard('{Escape}');
    await waitFor(async () => {
      await expect(page.queryByRole('dialog')).not.toBeInTheDocument();
    });
    // React Aria gives the focus back in the frame after the dialog has gone.
    await waitFor(async () => {
      await expect(control).toHaveFocus();
    });

    // A press opens them and the dialog takes the focus; a press outside closes them, with the
    // focus back on the icon.
    await userEvent.click(control);
    const pointerDialog = await page.findByRole('dialog', {
      name: 'Why it failed',
    });
    await waitFor(async () => {
      await expect(pointerDialog).toHaveFocus();
    });
    await userEvent.click(canvasElement.ownerDocument.body);
    await waitFor(async () => {
      await expect(page.queryByRole('dialog')).not.toBeInTheDocument();
    });
    // React Aria gives the focus back in the frame after the dialog has gone.
    await waitFor(async () => {
      await expect(control).toHaveFocus();
    });
  },
};

export const Warning: Story = {
  args: {
    'aria-label': 'What needs attention',
    tone: 'warning',
    children:
      'Two of the files are larger than the preview limit and show no thumbnail.',
  },
};

export const Info: Story = {
  args: {
    'aria-label': 'Details',
    tone: 'info',
    children: 'Queued behind 3 other uploads.',
  },
};

/** Beside the chip that shows the state, as a row shows it. */
export const BesideAChip: Story = {
  render: (args) => (
    <div className='flex items-center gap-1'>
      <Chip tone='error'>Failed</Chip>
      <StateDetails {...args} />
    </div>
  ),
};

/** A text longer than the window has room for scrolls in the popover, under Patina's scrollbar. */
export const LongText: Story = {
  args: {
    children: Array.from({ length: 80 }, (_, index) => (
      <p key={index}>{`File ${String(index + 1)} could not be read.`}</p>
    )),
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Why it failed' }),
    );
    const page = within(canvasElement.ownerDocument.body);
    const dialog = await page.findByRole('dialog', { name: 'Why it failed' });
    // The dialog holds the focus inside what scrolls, so the keyboard scrolls it at once.
    await waitFor(() => expect(dialog).toHaveFocus());
    const scroller = dialog.parentElement;
    if (!scroller) {
      throw new Error('The words stand in no scroller.');
    }
    await expect(await drawnBarsFaults(scroller)).toEqual([]);
    // Placed again, as when the window is resized, it stays where it was scrolled to.
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const { scrollTop } = scroller;
    view.dispatchEvent(new Event('resize'));
    await nextFrames(view);
    await expect(Math.abs(scroller.scrollTop - scrollTop)).toBeLessThan(1);
  },
};
