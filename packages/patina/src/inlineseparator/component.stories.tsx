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
 * In a line of text, each mark at the text's own size, with as much space before it as after. A
 * screen reader reads the text alone.
 */
export const InText: Story = {
  render: (args) => (
    <div className='bg-surface text-surface-foreground flex flex-col gap-2 p-4'>
      {marks.map((mark) => (
        <p key={mark} className='text-sm'>
          <span>harbor.jpg</span>
          <InlineSeparator {...args} mark={mark} />
          <span>October 1, 2026</span>
        </p>
      ))}
      <p className='text-xl'>
        <span>Larger text</span>
        <InlineSeparator {...args} mark='dot' />
        <span>a larger dot</span>
      </p>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const character of ['|', '–', '/']) {
      const mark = canvas.getByText(character);
      await expect(mark).toHaveAttribute('aria-hidden', 'true');
      const box = mark.getBoundingClientRect();
      const before = mark.previousElementSibling?.getBoundingClientRect();
      const after = mark.nextElementSibling?.getBoundingClientRect();
      await expect(box.left - (before?.right ?? 0)).toBeCloseTo(8, 0);
      await expect((after?.left ?? 0) - box.right).toBeCloseTo(8, 0);
    }
    const [small, large] = canvas.getAllByText('·');
    await expect(large?.offsetHeight).toBeGreaterThan(small?.offsetHeight ?? 0);
  },
};

/** Between controls in a row that has a gap of its own, so the mark brings no space (`mx-0`). */
export const BetweenControls: Story = {
  render: (args) => (
    <div className='bg-surface flex items-center gap-2 p-4 text-sm'>
      <Button>Rate</Button>
      <InlineSeparator {...args} className='mx-0' />
      <Button>Favorite</Button>
    </div>
  ),
};
