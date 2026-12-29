import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';

import { Button } from '../button/index.js';
import { Form } from '../form/index.js';
import { NumberField } from './index.js';

const meta = {
  title: 'Aria/NumberField',
  component: NumberField,
  args: { label: 'Quantity', defaultValue: 1 },
} satisfies Meta<typeof NumberField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Bounded: the steppers stop at the limits. */
export const WithBounds: Story = {
  args: {
    minValue: 0,
    maxValue: 10,
    description: 'Between 0 and 10.',
  },
};

export const Step: Story = {
  args: {
    label: 'Opacity',
    defaultValue: 0.5,
    step: 0.1,
    minValue: 0,
    maxValue: 1,
  },
};

export const Currency: Story = {
  args: {
    label: 'Price',
    defaultValue: 19.99,
    formatOptions: { style: 'currency', currency: 'USD' },
  },
};

export const Percent: Story = {
  args: {
    label: 'Discount',
    defaultValue: 0.15,
    formatOptions: { style: 'percent' },
  },
};

export const WithError: Story = {
  args: { errorMessage: 'Not enough in stock.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Quantity' });
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription(
      expect.stringContaining('Not enough in stock.'),
    );
  },
};

const onSubmit = fn();

/**
 * A shown error clears on the keystroke that fixes it, while the field keeps the focus, so the
 * submit button has moved before it is pressed. A number `validate` still refuses fixes nothing.
 */
export const ErrorClearsAsTyped: Story = {
  args: {
    defaultValue: undefined,
    validate: (value) =>
      Number.isNaN(value) || value % 2 !== 0 ? 'Enter an even number.' : null,
  },
  render: (args) => (
    <Form
      onSubmit={onSubmit}
      actions={
        <Button type='submit' tone='primary'>
          Order
        </Button>
      }
    >
      <NumberField {...args} />
    </Form>
  ),
  play: async ({ canvas, userEvent }) => {
    onSubmit.mockClear();
    const reason = 'Enter an even number.';
    const field = canvas.getByRole('textbox', { name: 'Quantity' });
    const submit = canvas.getByRole('button', { name: 'Order' });
    await userEvent.click(submit);
    await expect(field).toHaveFocus();
    await expect(field).toHaveAccessibleDescription(reason);
    await userEvent.keyboard('1');
    await expect(canvas.getByText(reason)).toBeVisible();
    await userEvent.keyboard('2');
    await expect(canvas.queryByText(reason)).toBeNull();
    await expect(field).toHaveFocus();
    await expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.click(submit);
    await expect(onSubmit).toHaveBeenCalledOnce();
  },
};

/**
 * A number under the minimum becomes the minimum when the field is left, so it fixes the error as
 * it is typed too; with `commitBehavior='validate'` it stays as typed, and so does the error.
 */
export const ErrorClearsWithinBounds: Story = {
  args: {
    defaultValue: undefined,
    minValue: 10,
    isRequired: true,
  },
  render: (args) => (
    <Form onSubmit={onSubmit} actions={<Button type='submit'>Order</Button>}>
      <NumberField {...args} label='Moved into its bounds' />
      <NumberField {...args} label='Kept as typed' commitBehavior='validate' />
    </Form>
  ),
  play: async ({ canvas, userEvent }) => {
    const moved = canvas.getByRole('textbox', {
      name: 'Moved into its bounds',
    });
    const kept = canvas.getByRole('textbox', { name: 'Kept as typed' });
    await userEvent.click(canvas.getByRole('button', { name: 'Order' }));
    await expect(moved).toHaveAttribute('aria-invalid', 'true');
    await expect(kept).toHaveAttribute('aria-invalid', 'true');
    await userEvent.type(moved, '1');
    await expect(moved).not.toHaveAttribute('aria-invalid');
    await userEvent.type(kept, '1');
    await expect(kept).toHaveAttribute('aria-invalid', 'true');
    await userEvent.type(kept, '2');
    await expect(kept).not.toHaveAttribute('aria-invalid');
  },
};

export const Disabled: Story = { args: { isDisabled: true } };

export const ReadOnly: Story = { args: { isReadOnly: true } };

export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState(3);
    return (
      <div className='flex flex-col gap-2'>
        <NumberField {...args} value={value} onChange={setValue} />
        <p className='text-surface-foreground-muted text-xs'>Value: {value}</p>
      </div>
    );
  },
};
