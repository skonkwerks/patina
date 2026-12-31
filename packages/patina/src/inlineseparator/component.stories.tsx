import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { Button } from '../aria/button/index.js';
import { InlineSeparator, type InlineSeparatorProps } from './index.js';

const meta = {
  title: 'Core/InlineSeparator',
  component: InlineSeparator,
} satisfies Meta<typeof InlineSeparator>;

export default meta;
type Story = StoryObj<typeof meta>;

const marks: readonly NonNullable<InlineSeparatorProps['mark']>[] = [
  'pipe',
  'dot',
  'dash',
  'slash',
];

/**
 * In a line of text, each mark at the text's own size, with the space its caller gives it (`mx-2`). A
 * screen reader reads the text alone.
 */
export const InText: Story = {
  render: (args) => (
    <div className='bg-surface text-surface-foreground flex flex-col gap-2 p-4'>
      {marks.map((mark) => (
        <p key={mark} className='text-sm'>
          <span>harbor.jpg</span>
          <InlineSeparator {...args} mark={mark} className='mx-2' />
          <span>October 1, 2026</span>
        </p>
      ))}
      <p className='text-xl'>
        <span>Larger text</span>
        <InlineSeparator {...args} mark='dot' className='mx-2' />
        <span>a larger dot</span>
      </p>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const separators = [
      ...canvasElement.querySelectorAll<HTMLElement>('p > [aria-hidden]'),
    ];
    await expect(separators).toHaveLength(marks.length + 1);
    for (const mark of separators) {
      await expect(getComputedStyle(mark).cursor).toBe('default');
      const box = mark.getBoundingClientRect();
      const before = mark.previousElementSibling?.getBoundingClientRect();
      const after = mark.nextElementSibling?.getBoundingClientRect();
      await expect(box.left - (before?.right ?? 0)).toBeCloseTo(8, 0);
      await expect((after?.left ?? 0) - box.right).toBeCloseTo(8, 0);
    }
    // The pipe is a line of one pixel, clear of the text's line above and below.
    const pipe = separators[0]?.getBoundingClientRect();
    const line = separators[0]?.parentElement?.getBoundingClientRect();
    await expect(pipe?.width).toBe(1);
    await expect((pipe?.top ?? 0) - (line?.top ?? 0)).toBeGreaterThan(2);
    await expect((line?.bottom ?? 0) - (pipe?.bottom ?? 0)).toBeGreaterThan(2);
    const [small, large] = canvas.getAllByText('·');
    await expect(large?.offsetHeight).toBeGreaterThan(small?.offsetHeight ?? 0);
  },
};

/** Between controls in a row, whose gap alone sets the space around the mark. */
export const BetweenControls: Story = {
  render: (args) => (
    <div className='bg-surface flex items-center gap-2 p-4 text-sm'>
      <Button>Rate</Button>
      <InlineSeparator {...args} />
      <Button>Favorite</Button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const mark = canvasElement.querySelector('div > [aria-hidden]');
    const box = mark?.getBoundingClientRect();
    const before = canvas.getByRole('button', { name: 'Rate' });
    const after = canvas.getByRole('button', { name: 'Favorite' });
    await expect(
      (box?.left ?? 0) - before.getBoundingClientRect().right,
    ).toBeCloseTo(8, 0);
    await expect(
      after.getBoundingClientRect().left - (box?.right ?? 0),
    ).toBeCloseTo(8, 0);
  },
};
