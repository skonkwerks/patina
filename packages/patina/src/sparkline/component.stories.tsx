import type { Meta, StoryObj } from '@storybook/react-vite';
import { I18nProvider } from 'react-aria-components';
import { expect } from 'storybook/test';

import { Stat, StatGroup } from '../stat/index.js';
import { Sparkline } from './index.js';

/** Seven days of p50 response times, in milliseconds, falling. */
const week = [240, 228, 251, 210, 196, 188, 180];

const meta = {
  title: 'Core/Sparkline',
  component: Sparkline,
  parameters: { layout: 'padded' },
  args: {
    data: week,
    'aria-label': 'Fell from 240 ms to 180 ms over 7 days',
  },
  render: (args) => (
    <div className='bg-surface border-surface-border w-64 rounded-lg border p-4'>
      <Sparkline {...args} />
    </div>
  ),
} satisfies Meta<typeof Sparkline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The value, or a failure naming what the story expected to find. */
const present = <T,>(value: T | null | undefined, what: string): T => {
  if (value === null || value === undefined) {
    throw new Error(`no ${what}`);
  }
  return value;
};

/** The dot that marks the latest value: the one in the latest value's color. */
const latestDot = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<HTMLElement>('span[style*="--sparkline-color"]');

/**
 * A week's trend, named in words for assistive technology. The line is in the layer's quieter
 * text color; the latest value, the one a number beside it states, is a dot in the palette's first
 * color at the line's end.
 */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const picture = canvas.getByRole('img', {
      name: 'Fell from 240 ms to 180 ms over 7 days',
    });
    const dot = present(latestDot(canvasElement), 'latest dot');
    await expect(dot.style.left).toBe('100%');
    const box = picture.getBoundingClientRect();
    const dotBox = dot.getBoundingClientRect();
    await expect(dotBox.left + dotBox.width / 2).toBeCloseTo(box.right, 0);
    await expect(dot.style.getPropertyValue('--sparkline-color')).toBe(
      'var(--patina-clr-chart-1)',
    );
    // In forced colors the system's highlight marks it: its color is a class's, which an inline
    // color would beat.
    await expect(dot.style.backgroundColor).toBe('');
    await expect(dot).toHaveClass('forced-colors:bg-[Highlight]');
  },
};

/**
 * Right to left, time runs from the right, as in a `CartesianChart` beside it: the latest value
 * stands at the left end.
 */
export const RightToLeft: Story = {
  render: (args) => (
    <I18nProvider locale='ar-EG'>
      <div dir='rtl' className='w-64'>
        <Sparkline {...args} />
      </div>
    </I18nProvider>
  ),
  play: async ({ canvas, canvasElement }) => {
    const picture = canvas.getByRole('img');
    const dot = present(latestDot(canvasElement), 'latest dot');
    const box = picture.getBoundingClientRect();
    const dotBox = dot.getBoundingClientRect();
    await expect(dotBox.left + dotBox.width / 2).toBeCloseTo(box.left, 0);
  },
};

/** Under a `Stat`, as a dashboard's figure: the number, then its week. */
export const UnderAStat: Story = {
  render: (args) => (
    <div className='bg-surface border-surface-border w-72 rounded-lg border px-6 pb-5'>
      <StatGroup>
        <Stat
          label='Response time p50'
          value='180 ms'
          description='in the last 7 days'
        />
      </StatGroup>
      <Sparkline {...args} />
    </div>
  ),
};

/** A line over a wash, for an amount, such as the requests served each day. */
export const Area: Story = {
  args: {
    variant: 'area',
    data: [1200, 1350, 1280, 1500, 1720, 1650, 1810],
    'aria-label': 'Rose from 1,200 to 1,810 requests a day over 7 days',
  },
};

/**
 * Counts, each its own column from zero, the latest in the palette's first color: a quiet day reads
 * as quiet, not as the bottom of the range.
 */
export const Columns: Story = {
  args: {
    variant: 'column',
    data: [12, 18, 9, 22, 15, 4, 17],
    'aria-label': '17 errors today; between 4 and 22 a day this week',
  },
  play: async ({ canvasElement }) => {
    const columns = [
      ...canvasElement.querySelectorAll<SVGRectElement>('svg rect'),
    ];
    await expect(columns).toHaveLength(7);
    const latest = present(columns.at(-1), 'latest column');
    await expect(latest.style.getPropertyValue('--sparkline-color')).toBe(
      'var(--patina-clr-chart-1)',
    );
    // In forced colors the system's highlight marks it, as a class's color, not an attribute's.
    await expect(latest).not.toHaveAttribute('fill');
    await expect(latest).toHaveClass('forced-colors:fill-[Highlight]');
    await expect(latestDot(canvasElement)).toBeNull();
  },
};

/**
 * A gap breaks the line, and a value with a gap on each side stands as a dot of its own. The latest
 * value is the last one there is, so a day not yet read leaves the dot on the day before.
 */
export const Gaps: Story = {
  args: {
    data: [240, 228, null, 210, null, 188, 180, null],
    'aria-label': 'Fell from 240 ms to 180 ms over 8 days, 3 days with no data',
  },
  play: async ({ canvasElement }) => {
    const path = present(
      canvasElement.querySelector('svg path'),
      'line',
    ).getAttribute('d');
    // Three runs: the first two days, the lone day (its run has no length, so its dot shows it),
    // and the last two.
    await expect(path?.split('M')).toHaveLength(4);
    await expect(
      canvasElement.querySelectorAll('span[aria-hidden]'),
    ).toHaveLength(2);
    const left = present(latestDot(canvasElement), 'latest dot').style.left;
    await expect(Number.parseFloat(left)).toBeCloseTo((6 / 7) * 100);
  },
};

/** A range of its own, such as a percentage from 0 to 100, so a small change stays small. */
export const FixedRange: Story = {
  args: {
    data: [99.2, 99.4, 98.9, 99.6, 99.5, 99.8, 99.7],
    min: 0,
    max: 100,
    'aria-label': '99.7% today; between 98.9% and 99.8% this week',
  },
};

/** One value, as a range with a single bucket: a dot, centered, not an empty space. */
export const OneValue: Story = {
  args: { data: [180], 'aria-label': '180 ms today' },
  play: async ({ canvasElement }) => {
    await expect(
      present(latestDot(canvasElement), 'latest dot').style.left,
    ).toBe('50%');
  },
};

/** On each layer, the line in that layer's quieter text and the dot ringed in its color. */
export const OnEachLayer: Story = {
  render: (args) => (
    <div className='flex flex-col gap-4'>
      <div className='bg-canvas w-64 p-4'>
        <Sparkline {...args} layer='canvas' />
      </div>
      <div className='bg-surface border-surface-border w-64 rounded-lg border p-4'>
        <Sparkline {...args} layer='surface' />
      </div>
      <div className='bg-overlay border-overlay-border w-64 rounded-lg border p-4'>
        <Sparkline {...args} layer='overlay' />
      </div>
    </div>
  ),
};
