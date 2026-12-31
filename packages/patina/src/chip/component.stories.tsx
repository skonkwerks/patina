import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { BUILT_IN_THEMES } from '../composites/themepicker/index.js';
import {
  contrastRatio,
  paintedColor,
  TEXT_CONTRAST,
} from '../internal/contrast.testing.js';
import { Chip, type StatusTone } from './index.js';

const tones = [
  'neutral',
  'info',
  'success',
  'warning',
  'error',
] as const satisfies readonly StatusTone[];

const meta = {
  title: 'Core/Chip',
  component: Chip,
  args: { children: 'Draft' },
  argTypes: { tone: { control: 'select', options: tones } },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A plain category: a surface chip with a border. */
export const Neutral: Story = {};

/** Every tone, each with its own words: the color is never the only signal. */
export const Tones: Story = {
  render: () => (
    <div className='flex flex-wrap items-center gap-2'>
      <Chip tone='neutral'>Draft</Chip>
      <Chip tone='info'>Running</Chip>
      <Chip tone='success'>Published</Chip>
      <Chip tone='warning'>Expiring soon</Chip>
      <Chip tone='error'>Failed</Chip>
    </div>
  ),
};

/** Beside a row's title, where a chip usually stands. */
export const BesideATitle: Story = {
  render: () => (
    <div className='bg-surface border-surface-border flex items-center gap-2 rounded-lg border p-4'>
      <span className='text-surface-foreground text-sm font-medium'>
        Quarterly report
      </span>
      <Chip tone='success'>Published</Chip>
      <Chip>Finance</Chip>
    </div>
  ),
};

/**
 * In a space narrower than its words, such as a small tile: the chip takes the space's width and
 * ends its words with an ellipsis on one line, and the whole words stay in the page.
 */
export const InANarrowSpace: Story = {
  args: { children: 'Collecting outputs', tone: 'info' },
  render: (args) => (
    <div className='bg-surface border-surface-border flex size-20 flex-col items-center justify-center rounded-lg border p-1'>
      <Chip {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const label = canvas.getByText('Collecting outputs');
    const chip = label.parentElement;
    const tile = chip?.parentElement;
    if (!chip || !tile) {
      throw new Error('The chip has no tile.');
    }
    const inner = tile.getBoundingClientRect();
    const space = getComputedStyle(tile);
    const start =
      inner.left +
      parseFloat(space.borderLeftWidth) +
      parseFloat(space.paddingLeft);
    const end =
      inner.right -
      parseFloat(space.borderRightWidth) -
      parseFloat(space.paddingRight);
    const drawn = chip.getBoundingClientRect();
    await expect(drawn.left).toBeGreaterThanOrEqual(start);
    await expect(drawn.right).toBeLessThanOrEqual(end);
    // Its words are cut, on one line.
    await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
    await expect(drawn.height).toBeLessThan(24);
  },
};

/**
 * In a space narrower than one character and the ellipsis: the chip keeps that room (3.75em) and
 * stands past the space, so it still shows the start of its words, never its color alone.
 */
export const InATinySpace: Story = {
  args: { children: 'At risk', tone: 'warning' },
  render: (args) => (
    <div className='flex w-4 items-center'>
      <Chip {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const label = canvas.getByText('At risk');
    const chip = label.parentElement;
    if (!chip) {
      throw new Error('The words have no chip.');
    }
    const chipFont = getComputedStyle(chip);
    await expect(chip.getBoundingClientRect().width).toBe(
      3.75 * parseFloat(chipFont.fontSize),
    );
    // What is left for the words holds a full-width character and a full-width ellipsis, 1em each.
    await expect(label.clientWidth).toBeGreaterThanOrEqual(
      2 * parseFloat(getComputedStyle(label).fontSize),
    );
  },
};

/**
 * On a selected row under the pointer, the strongest fill a row has, in every built-in theme and both
 * modes: a chip's background is opaque, so the row does not show through it, and its words reach
 * 4.5:1.
 */
export const OnASelectedRow: Story = {
  // It draws both modes itself, so it runs in the light run alone (`BOTH_MODES_TAG`).
  tags: ['both-modes'],
  render: () => (
    <div className='grid grid-cols-2'>
      {BUILT_IN_THEMES.flatMap(({ id }) =>
        (['light', 'dark'] as const).map((mode) => (
          <div key={`${id} ${mode}`} data-patina-theme={id}>
            <div className={`bg-surface p-2 ${mode === 'dark' ? 'dark' : ''}`}>
              <div className='bg-primary/12 text-surface-foreground flex flex-wrap gap-2 p-3 text-sm'>
                {tones.map((tone) => (
                  <Chip key={tone} tone={tone}>
                    {`${id} ${mode} ${tone}`}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const { id } of BUILT_IN_THEMES) {
      for (const mode of ['light', 'dark']) {
        for (const tone of tones) {
          const name = `${id} ${mode} ${tone}`;
          const label = canvas.getByText(name);
          const chip = label.parentElement;
          if (!chip) {
            throw new Error(`${name}: the words have no chip.`);
          }
          const { backgroundColor } = getComputedStyle(chip);
          const drawn = paintedColor(backgroundColor);
          // The same over black and over white: nothing behind it shows through.
          await expect(paintedColor('black', backgroundColor), name).toBe(
            paintedColor('white', backgroundColor),
          );
          await expect(
            contrastRatio(getComputedStyle(label).color, drawn),
            name,
          ).toBeGreaterThanOrEqual(TEXT_CONTRAST);
        }
      }
    }
  },
};
