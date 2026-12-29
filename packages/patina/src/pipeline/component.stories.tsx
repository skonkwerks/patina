import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { I18nProvider } from '../aria/i18n/index.js';
import { Pipeline } from './index.js';

const meta = {
  title: 'Core/Pipeline',
  component: Pipeline,
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'Orders by stage',
    stages: [
      {
        id: 'placed',
        label: 'Placed',
        value: 6,
        description: 'since this morning',
      },
      { id: 'packed', label: 'Packed', value: 0 },
      { id: 'shipped', label: 'Shipped', value: 0 },
    ],
  },
  render: (args) => (
    <div className='bg-surface border-surface-border w-[40rem] max-w-full rounded-lg border p-6'>
      <Pipeline {...args} />
    </div>
  ),
} satisfies Meta<typeof Pipeline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The value, or a failure naming what the story expected to find. */
const present = <T,>(value: T | null | undefined, what: string): T => {
  if (value === null || value === undefined) {
    throw new Error(`no ${what}`);
  }
  return value;
};

/** Each stage's item, in order. */
const stageItems = (canvasElement: HTMLElement) => [
  ...canvasElement.querySelectorAll('ol > li'),
];

/** The arrow before a stage, which the first has none of. */
const arrowOf = (item: Element) => item.querySelector('[aria-hidden="true"]');

/** Each stage's tile, in order. */
const tileBoxes = (items: readonly Element[]) =>
  items.map((item) =>
    present(item.querySelector('dl'), 'tile').getBoundingClientRect(),
  );

/** The first three of a list, each present. */
const firstThree = <T,>(list: readonly T[]) =>
  [
    present(list[0], 'first'),
    present(list[1], 'second'),
    present(list[2], 'third'),
  ] as const;

/**
 * Stages in a row, in a container wide enough: an ordered list, named, each stage a tile with its
 * count, every tile the same width and height though only one has a description, an arrow in each gap.
 * The empty stages are muted, so where things are shows at a glance.
 */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const list = canvas.getByRole('list', { name: 'Orders by stage' });
    await expect(list.tagName).toBe('OL');
    const items = stageItems(canvasElement);
    await expect(items).toHaveLength(3);
    const tiles = firstThree(tileBoxes(items));
    const [first] = tiles;
    for (const tile of tiles) {
      await expect(Math.round(tile.width)).toBe(Math.round(first.width));
      await expect(Math.round(tile.height)).toBe(Math.round(first.height));
      await expect(Math.round(tile.top)).toBe(Math.round(first.top));
    }
    await expect(arrowOf(firstThree(items)[0])).toBeNull();
    // Each arrow in the gap before its tile, pointing along the row.
    const arrow = present(arrowOf(firstThree(items)[1]), 'arrow');
    const box = arrow.getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(tiles[0].right - 1);
    await expect(box.right).toBeLessThanOrEqual(tiles[1].left + 1);
    await expect(getComputedStyle(arrow).rotate).toMatch(/^(none|0deg)$/);
    // A zero stage is muted; the stage with things at it is not.
    const placed = canvas.getByText('6');
    const packed = present(
      canvas.getByText('Packed').nextElementSibling,
      'packed value',
    );
    await expect(getComputedStyle(packed).color).toBe(
      getComputedStyle(canvas.getByText('since this morning')).color,
    );
    await expect(getComputedStyle(placed).color).not.toBe(
      getComputedStyle(packed).color,
    );
  },
};

/**
 * In a container narrower than three stages need for a row (36rem), the stages stack, each under
 * the one before, and the arrows between point down.
 */
export const Narrow: Story = {
  render: (args) => (
    <div className='bg-surface border-surface-border w-72 rounded-lg border p-4'>
      <Pipeline {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const items = stageItems(canvasElement);
    const tiles = firstThree(tileBoxes(items));
    await expect(tiles[1].top).toBeGreaterThan(tiles[0].bottom);
    await expect(tiles[2].top).toBeGreaterThan(tiles[1].bottom);
    await expect(Math.round(tiles[1].left)).toBe(Math.round(tiles[0].left));
    const arrow = present(arrowOf(firstThree(items)[1]), 'arrow');
    await expect(getComputedStyle(arrow).rotate).toBe('90deg');
    const box = arrow.getBoundingClientRect();
    await expect(box.top).toBeGreaterThanOrEqual(tiles[0].bottom - 1);
    await expect(box.bottom).toBeLessThanOrEqual(tiles[1].top + 1);
  },
};

/**
 * Right to left, in a row: the stages run from the right, and the arrows point to the left, the
 * way things move.
 */
export const RightToLeft: Story = {
  render: (args) => (
    <I18nProvider locale='he-IL'>
      <div
        dir='rtl'
        className='bg-surface border-surface-border w-[40rem] rounded-lg border p-6'
      >
        <Pipeline {...args} />
      </div>
    </I18nProvider>
  ),
  play: async ({ canvasElement }) => {
    const items = stageItems(canvasElement);
    const tiles = firstThree(tileBoxes(items));
    await expect(tiles[0].left).toBeGreaterThan(tiles[1].right);
    const arrow = present(arrowOf(firstThree(items)[1]), 'arrow');
    await expect(getComputedStyle(arrow).rotate).toBe('180deg');
    const box = arrow.getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(tiles[1].right - 1);
    await expect(box.right).toBeLessThanOrEqual(tiles[0].left + 1);
  },
};

/**
 * On the page's canvas, each stage is a tile of the surface, so it still reads as a step, and its
 * text takes the surface's colors. Checked by the classes, since a theme may give two layers the
 * same color.
 */
export const OnTheCanvas: Story = {
  args: { layer: 'canvas' },
  render: (args) => (
    <div className='bg-canvas w-[40rem] p-6'>
      <Pipeline {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const tile = present(canvasElement.querySelector('dl'), 'tile');
    await expect(tile.className).toContain('bg-surface');
    await expect(canvas.getByText('Placed').className).toContain(
      'text-surface-foreground-muted',
    );
    await expect(canvas.getByText('6').className).toContain(
      'text-surface-foreground',
    );
    await expect(canvas.getByText('since this morning').className).toContain(
      'text-surface-foreground-muted',
    );
  },
};

/**
 * A value keeps its size in a tile: the stages stand in a row only once each tile has room for a
 * value of about eight characters, and stack before.
 */
export const LargeValuesKeepTheirSize: Story = {
  args: {
    'aria-label': 'Revenue by stage',
    stages: [
      { id: 'quoted', label: 'Quoted', value: '$12,480' },
      { id: 'invoiced', label: 'Invoiced', value: '$8,215' },
      { id: 'paid', label: 'Paid', value: '$31,902' },
    ],
  },
  play: async ({ canvasElement }) => {
    const items = firstThree(stageItems(canvasElement));
    const tiles = firstThree(tileBoxes(items));
    await expect(Math.round(tiles[1].top)).toBe(Math.round(tiles[0].top));
    for (const [index, item] of items.entries()) {
      const value = present(item.querySelector('dd'), 'value');
      await expect(getComputedStyle(value).fontSize).toBe('30px');
      // On one line: under one and a half of its line height.
      await expect(value.getBoundingClientRect().height).toBeLessThan(
        parseFloat(getComputedStyle(value).lineHeight) * 1.5,
      );
      const text = document.createRange();
      text.selectNodeContents(value);
      const textBox = text.getBoundingClientRect();
      const tile = present(tiles[index], 'tile');
      await expect(textBox.left).toBeGreaterThanOrEqual(tile.left);
      await expect(textBox.right).toBeLessThanOrEqual(tile.right);
    }
  },
};

/** Five stages, which need about 64rem for a row. */
const FIVE = [
  { id: 'placed', label: 'Placed', value: 12 },
  { id: 'paid', label: 'Paid', value: 9 },
  { id: 'packed', label: 'Packed', value: 4 },
  { id: 'shipped', label: 'Shipped', value: 14 },
  { id: 'delivered', label: 'Delivered', value: 31 },
];

/**
 * The more stages, the wider the container a row needs: five stages stack at 50rem, where three
 * would stand in a row, and stand in a row at 66rem.
 */
export const FiveStages: Story = {
  render: () => (
    <div className='flex flex-col gap-4'>
      {(['w-[50rem]', 'w-[66rem]'] as const).map((width) => (
        <div
          key={width}
          className={`bg-surface border-surface-border rounded-lg border ${width}`}
          data-frame={width}
        >
          <Pipeline aria-label='Orders by stage' stages={FIVE} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const frame of canvasElement.querySelectorAll('[data-frame]')) {
      const tiles = [...frame.querySelectorAll('dl')].map((tile) =>
        tile.getBoundingClientRect(),
      );
      await expect(tiles).toHaveLength(5);
      const [first, second] = tiles;
      const isRow =
        Math.round(present(first, 'first').top) ===
        Math.round(present(second, 'second').top);
      await expect(isRow).toBe(
        frame.getAttribute('data-frame') === 'w-[66rem]',
      );
    }
  },
};
