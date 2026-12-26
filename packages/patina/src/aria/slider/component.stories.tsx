import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';

import { Slider } from './index.js';

const meta = {
  title: 'Aria/Slider',
  component: Slider,
  args: { label: 'Volume', defaultValue: 40 },
  decorators: [
    (Story) => (
      <div className='w-72'>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithStep: Story = {
  args: { label: 'Rating', minValue: 0, maxValue: 5, step: 1, defaultValue: 3 },
};

export const Disabled: Story = { args: { isDisabled: true } };

/** No visible label: the slider carries `aria-label`. */
export const WithoutVisibleLabel: Story = {
  args: { label: undefined, 'aria-label': 'Volume' },
};

/** `hasValueOutput` puts the current value at the end of the label row. */
export const WithValueOutput: Story = { args: { hasValueOutput: true } };

/**
 * A slider that shows its value beside one that does not: the value stands in the label's line, so
 * the two are as tall, and their tracks are level.
 */
export const ValueKeepsTheRowLevel: Story = {
  render: (args) => (
    // `items-start`: a stretching row would make the two as tall whatever their headers.
    <div className='flex items-start gap-4'>
      <Slider {...args} label='Volume' hasValueOutput />
      <Slider {...args} label='Balance' />
    </div>
  ),
  play: async ({ canvas }) => {
    const [withValue, without] = canvas.getAllByRole('group');
    if (withValue === undefined || without === undefined) {
      throw new Error('The story draws two sliders.');
    }
    await expect(withValue.getBoundingClientRect().height).toBe(
      without.getBoundingClientRect().height,
    );
  },
};

/** The value is formatted for the user's locale with `formatOptions`, here as a percent. */
export const WithValueOutputAsPercent: Story = {
  args: {
    label: 'Opacity',
    hasValueOutput: true,
    minValue: 0,
    maxValue: 1,
    step: 0.01,
    defaultValue: 0.75,
    formatOptions: { style: 'percent' },
  },
};

/** Controlled: the caller holds `value`, and the slider shows it with `hasValueOutput`. */
export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState(60);
    return (
      <Slider {...args} hasValueOutput value={value} onChange={setValue} />
    );
  },
};
