import type { Meta, StoryObj } from '@storybook/react-vite';
import { I18nProvider } from 'react-aria-components';
import { expect, fn, waitFor } from 'storybook/test';

import { ImageComparison } from './index.js';

const picture = (color: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="400" height="200" fill="${color}"/></svg>`,
  )}`;

const meta = {
  title: 'Composites/ImageComparison',
  component: ImageComparison,
  args: {
    'aria-label': 'Harbor, original and edited',
    before: <img src={picture('#64748b')} alt='Harbor in gray' />,
    after: <img src={picture('#0369a1')} alt='Harbor in color' />,
    onPositionChange: fn(),
    onPositionChangeEnd: fn(),
  },
  decorators: [
    (Story) => (
      <div className='w-[400px]'>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ImageComparison>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The element that is cut at the divider. */
const cut = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<HTMLElement>('[style*="clip-path"]')?.style
    .clipPath;

/** The arrow keys move the divider, and both pictures keep their size. */
export const Default: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const slider = canvas.getByRole('slider', {
      name: 'Harbor, original and edited',
    });
    await expect(slider).toHaveAttribute('aria-valuetext', '50%');
    await expect(canvas.getByText('Before')).toBeVisible();
    await expect(canvas.getByText('After')).toBeVisible();
    await expect(cut(canvasElement)).toBe('inset(0px 50% 0px 0px)');
    const before = canvas.getByRole('img', { name: 'Harbor in gray' });
    const after = canvas.getByRole('img', { name: 'Harbor in color' });
    await waitFor(() => expect(after.getBoundingClientRect().height).toBe(200));
    await expect(before.getBoundingClientRect()).toEqual(
      after.getBoundingClientRect(),
    );
    await userEvent.tab();
    await expect(slider).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(cut(canvasElement)).toBe('inset(0px 49% 0px 0px)');
    await expect(args.onPositionChange).toHaveBeenLastCalledWith(0.51);
    await expect(args.onPositionChangeEnd).toHaveBeenLastCalledWith(0.51);
    await userEvent.keyboard('{Home}');
    await expect(cut(canvasElement)).toBe('inset(0px 100% 0px 0px)');
  },
};

/** From top to bottom: Arrow up moves the divider up, which displays less of the first picture. */
export const Vertical: Story = {
  args: { orientation: 'vertical', defaultPosition: 0.25 },
  play: async ({ args, canvasElement, canvas, userEvent }) => {
    await expect(cut(canvasElement)).toBe('inset(0px 0px 75%)');
    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}');
    await expect(args.onPositionChange).toHaveBeenLastCalledWith(0.24);
    const box = canvasElement
      .querySelector('[style*="clip-path"]')
      ?.getBoundingClientRect();
    const thumb = canvas
      .getByRole('slider')
      .closest('[data-rac]')
      ?.getBoundingClientRect();
    await expect(
      ((thumb?.y ?? 0) + (thumb?.height ?? 0) / 2 - (box?.y ?? 0)) / 200,
    ).toBeCloseTo(0.24, 1);
  },
};

/** In a right-to-left language the first picture is at the right. */
export const RightToLeft: Story = {
  args: { defaultPosition: 0.3 },
  render: (args) => (
    <I18nProvider locale='ar-EG'>
      <div dir='rtl'>
        <ImageComparison {...args} />
      </div>
    </I18nProvider>
  ),
  play: async ({ canvasElement }) => {
    await expect(cut(canvasElement)).toBe('inset(0px 0px 0px 70%)');
  },
};

/** Wrapped images, a limited height and a position between two steps: all stay in line. */
export const InLine: Story = {
  args: {
    className: 'max-h-32',
    position: 1 / 3,
    before: (
      <picture>
        <img src={picture('#64748b')} alt='Harbor in gray' />
      </picture>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    const before = canvas.getByRole('img', { name: 'Harbor in gray' });
    const after = canvas.getByRole('img', { name: 'Harbor in color' });
    await waitFor(() => expect(after.getBoundingClientRect().height).toBe(128));
    await expect(before.getBoundingClientRect()).toEqual(
      after.getBoundingClientRect(),
    );
    await expect(before).toHaveStyle({ objectFit: 'cover' });
    await expect(cut(canvasElement)).toBe('inset(0px 67% 0px 0px)');
  },
};

/** Without labels, and disabled. */
export const Disabled: Story = {
  args: { isDisabled: true, beforeText: '', afterText: '' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('slider')).toBeDisabled();
    await expect(canvas.queryByText('Before')).not.toBeInTheDocument();
  },
};
