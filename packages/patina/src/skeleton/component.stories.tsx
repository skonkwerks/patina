import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { Skeleton, SkeletonGroup } from './index.js';

const meta = {
  title: 'Core/Skeleton',
  component: Skeleton,
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A person and a paragraph on their way. Assistive technology reads the words alone. */
export const Default: Story = {
  render: () => (
    <SkeletonGroup
      pendingText='Loading the customer'
      className='flex w-80 flex-col gap-4 text-sm'
    >
      <div className='flex items-center gap-3'>
        <Skeleton shape='circle' />
        <Skeleton lines={2} className='flex-1' />
      </div>
      <Skeleton shape='box' className='h-32 w-full' />
      <Skeleton lines={3} />
    </SkeletonGroup>
  ),
  play: async ({ canvas }) => {
    const status = canvas.getByRole('status');
    await expect(status).toHaveTextContent(/^Loading the customer$/);
    // The class is on the group itself, so it can take its place in a flex or grid layout.
    await expect(status).toHaveClass('flex');
    await expect(canvas.getByText('Loading the customer')).toHaveClass(
      'sr-only',
    );
  },
};

/** A text skeleton is as tall as the text it stands for, whatever the text's size. */
export const TakesTheHeightOfText: Story = {
  render: () => (
    <div className='grid w-96 grid-cols-2 items-start gap-4'>
      <p data-testid='small-text' className='text-sm'>
        One
        <br />
        Two
        <br />
        Three
      </p>
      <p data-testid='small-skeleton' className='text-sm'>
        <Skeleton lines={3} />
      </p>
      <p data-testid='large-text' className='text-2xl'>
        One
      </p>
      <p data-testid='large-skeleton' className='text-2xl'>
        <Skeleton />
      </p>
    </div>
  ),
  play: async ({ canvas }) => {
    const heightOf = (id: string) =>
      canvas.getByTestId(id).getBoundingClientRect().height;
    await expect(heightOf('small-skeleton')).toBeCloseTo(
      heightOf('small-text'),
      0,
    );
    await expect(heightOf('large-skeleton')).toBeCloseTo(
      heightOf('large-text'),
      0,
    );
  },
};
