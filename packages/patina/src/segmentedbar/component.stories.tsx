import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { SegmentedBar } from './index.js';

const meta = {
  title: 'Core/SegmentedBar',
  component: SegmentedBar,
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'Orders by status',
    segments: [
      { id: 'delivered', label: 'Delivered', value: 14, tone: 'success' },
      { id: 'transit', label: 'In transit', value: 4, tone: 'info' },
      { id: 'processing', label: 'Processing', value: 6, tone: 'neutral' },
    ],
  },
  render: (args) => (
    <div className='bg-surface border-surface-border w-[36rem] max-w-full rounded-lg border p-6'>
      <SegmentedBar {...args} />
    </div>
  ),
} satisfies Meta<typeof SegmentedBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The value, or a failure naming what the story expected to find. */
const present = <T,>(value: T | null | undefined, what: string): T => {
  if (value === null || value === undefined) {
    throw new Error(`no ${what}`);
  }
  return value;
};

/** The bar's drawn parts, in order. */
const drawnParts = (canvasElement: HTMLElement) => {
  const bar = canvasElement.querySelector('[aria-hidden="true"]');
  if (!(bar instanceof HTMLElement)) {
    throw new Error('no bar');
  }
  return { bar, parts: [...bar.children] };
};

/**
 * A whole's parts: the bar, hidden from assistive technology, each part as wide as its share; and
 * the legend, a named list, which says each part's name and value in words, so no part is known by
 * its color alone.
 */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const legend = canvas.getByRole('list', { name: 'Orders by status' });
    await expect(legend.querySelectorAll('li')).toHaveLength(3);
    await expect(canvas.getByText('Delivered').parentElement).toHaveTextContent(
      'Delivered14',
    );
    const { parts } = drawnParts(canvasElement);
    await expect(parts).toHaveLength(3);
    const [delivered, transit, processing] = parts.map(
      (part) => part.getBoundingClientRect().width,
    );
    if (
      delivered === undefined ||
      transit === undefined ||
      processing === undefined
    ) {
      throw new Error('a part is not drawn');
    }
    await expect(delivered / transit).toBeCloseTo(14 / 4, 0);
    await expect(processing / transit).toBeCloseTo(6 / 4, 0);
    // Each part's color, and its swatch's: three different ones.
    const colors = parts.map((part) => getComputedStyle(part).backgroundColor);
    await expect(new Set(colors).size).toBe(3);
    const swatch = present(
      canvas.getByText('Delivered').previousElementSibling,
      'swatch',
    );
    await expect(getComputedStyle(swatch).backgroundColor).toBe(colors[0]);
  },
};

/** With nothing in any part, the bar is empty and the legend still names every part, each 0, muted. */
export const AllZero: Story = {
  args: {
    segments: [
      { id: 'delivered', label: 'Delivered', value: 0, tone: 'success' },
      { id: 'transit', label: 'In transit', value: 0, tone: 'info' },
      { id: 'processing', label: 'Processing', value: 0, tone: 'neutral' },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(drawnParts(canvasElement).parts).toHaveLength(0);
    await expect(canvas.getAllByText('0')).toHaveLength(3);
    const zero = present(canvas.getAllByText('0')[0], 'zero');
    const name = canvas.getByText('Delivered');
    await expect(getComputedStyle(zero).color).not.toBe(
      getComputedStyle(name).color,
    );
  },
};

/** One part with a value fills the bar; the others take no room and stay in the legend. */
export const OnePart: Story = {
  args: {
    segments: [
      { id: 'delivered', label: 'Delivered', value: 0, tone: 'success' },
      { id: 'transit', label: 'In transit', value: 0, tone: 'info' },
      { id: 'processing', label: 'Processing', value: 6, tone: 'neutral' },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    const { bar, parts } = drawnParts(canvasElement);
    await expect(parts).toHaveLength(1);
    await expect(
      Math.round(present(parts[0], 'part').getBoundingClientRect().width),
    ).toBe(Math.round(bar.getBoundingClientRect().width));
    await expect(canvas.getByRole('list').querySelectorAll('li')).toHaveLength(
      3,
    );
  },
};

/** A month's revenue by payment state, each part's tone what its state means. */
const REVENUE = [
  { id: 'paid', label: 'Paid', value: 12_400, tone: 'success' },
  { id: 'pending', label: 'Pending', value: 3_100, tone: 'warning' },
  { id: 'refunded', label: 'Refunded', value: 800, tone: 'error' },
] as const;

/** Values in the locale's number format by default: 12,400 in English. */
export const LocaleFormat: Story = {
  args: { 'aria-label': 'Revenue by payment state', segments: REVENUE },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('12,400')).toBeInTheDocument();
    await expect(canvas.getByText('800')).toBeInTheDocument();
  },
};

/** Values as the caller writes them (`formatValue`), such as a currency in thousands. */
export const FormattedValues: Story = {
  args: {
    'aria-label': 'Revenue by payment state',
    segments: REVENUE,
    formatValue: (value: number) => `$${(value / 1000).toFixed(1)}k`,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('$12.4k')).toBeInTheDocument();
    await expect(canvas.getByText('$0.8k')).toBeInTheDocument();
  },
};

/**
 * On the page's canvas, the track takes the canvas's border color, the legend its text, and a
 * neutral part its muted text. Checked by the classes, since a theme may give two layers the same
 * color.
 */
export const OnTheCanvas: Story = {
  args: { layer: 'canvas' },
  render: (args) => (
    <div className='bg-canvas w-[36rem] p-6'>
      <SegmentedBar {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const { bar, parts } = drawnParts(canvasElement);
    await expect(bar.className).toContain('bg-canvas-border');
    await expect(canvas.getByRole('list').className).toContain(
      'text-canvas-foreground',
    );
    await expect(present(parts[2], 'neutral part').className).toContain(
      'bg-canvas-foreground-muted',
    );
  },
};
