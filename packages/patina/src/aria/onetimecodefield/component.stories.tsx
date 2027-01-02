import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';

import { Button } from '../button/index.js';
import { Form } from '../form/index.js';
import { OneTimeCodeField } from './index.js';

const meta = {
  title: 'Aria/OneTimeCodeField',
  component: OneTimeCodeField,
  args: { label: 'Code', onChange: fn(), onComplete: fn() },
} satisfies Meta<typeof OneTimeCodeField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Digits alone are taken, and the last one completes the code once. */
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Code' });
    await expect(input).toHaveAttribute('autocomplete', 'one-time-code');
    await expect(input).toHaveAttribute('inputmode', 'numeric');
    await userEvent.type(input, '12a3-45');
    await expect(input).toHaveValue('12345');
    await expect(args.onComplete).not.toHaveBeenCalled();
    await userEvent.type(input, '6');
    await expect(args.onComplete).toHaveBeenCalledTimes(1);
    await expect(args.onComplete).toHaveBeenCalledWith('123456');
    await userEvent.type(input, '7');
    await expect(input).toHaveValue('123456');
    await expect(args.onComplete).toHaveBeenCalledTimes(1);
    await expect(args.onChange).toHaveBeenLastCalledWith('123456');
  },
};

/** A code pasted with its hyphen is taken whole, and so is a second one pasted after the first. */
export const Pasted: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Code' });
    await userEvent.click(input);
    await userEvent.paste('123-456');
    await expect(input).toHaveValue('123456');
    await userEvent.paste('654 321');
    await expect(input).toHaveValue('654321');
    await expect(args.onComplete).toHaveBeenCalledTimes(2);
  },
};

/** Each character stands in the middle of its cell, the last as well as the first. */
export const InItsCell: Story = {
  args: { defaultValue: '480216' },
  play: async ({ canvas, canvasElement }) => {
    await document.fonts.ready;
    const input = canvas.getByRole<HTMLInputElement>('textbox', {
      name: 'Code',
    });
    const cells = [...canvasElement.querySelectorAll('[aria-hidden] > div')];
    await expect(cells).toHaveLength(6);
    const style = getComputedStyle(input);
    const context = document.createElement('canvas').getContext('2d');
    if (context === null) {
      throw new Error('No canvas to measure the text with');
    }
    context.font = style.font;
    const letter = context.measureText('0').width;
    const step = letter + Number.parseFloat(style.letterSpacing);
    const start =
      input.getBoundingClientRect().left +
      Number.parseFloat(style.paddingLeft) +
      letter / 2;
    for (const [position, cell] of cells.entries()) {
      const { left, width } = cell.getBoundingClientRect();
      await expect(
        Math.abs(start + position * step - (left + width / 2)),
        `character ${position + 1}`,
      ).toBeLessThan(1.5);
    }
  },
};

const sent = fn();

/** Submitted with characters missing, the field says how many it takes. */
export const Incomplete: Story = {
  render: (args) => (
    <Form
      className='w-72'
      onSubmit={sent}
      actions={
        <Button type='submit' variant='solid' tone='primary'>
          Verify
        </Button>
      }
    >
      <OneTimeCodeField {...args} isRequired />
    </Form>
  ),
  beforeEach: () => {
    sent.mockClear();
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Code' });
    await userEvent.type(input, '123');
    await userEvent.click(canvas.getByRole('button', { name: 'Verify' }));
    await waitFor(() =>
      expect(canvas.getByText('Enter all 6 characters')).toBeVisible(),
    );
    await expect(sent).not.toHaveBeenCalled();
    await userEvent.type(input, '456');
    await expect(canvas.queryByText('Enter all 6 characters')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Verify' }));
    await expect(sent).toHaveBeenCalledTimes(1);
  },
};

/** The last character submits the form, which holds the whole code by then and finds it valid. */
export const SubmitsWhenComplete: Story = {
  render: (args) => (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        sent(new FormData(event.currentTarget).get('code'));
      }}
    >
      <OneTimeCodeField
        {...args}
        name='code'
        isRequired
        onComplete={() => document.querySelector('form')?.requestSubmit()}
      />
    </form>
  ),
  beforeEach: () => {
    sent.mockClear();
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Code' });
    await userEvent.type(input, '123456');
    await waitFor(() => expect(sent).toHaveBeenCalledWith('123456'));
    await userEvent.clear(input);
    await userEvent.paste('654-321');
    await waitFor(() => expect(sent).toHaveBeenLastCalledWith('654321'));
    // The same code again, such as after a failed request.
    await userEvent.paste('654321');
    await waitFor(() => expect(sent).toHaveBeenCalledTimes(3));
  },
};

/** A form's reset puts the first code back, and nobody entered it, so nothing is complete. */
export const Reset: Story = {
  args: { defaultValue: '123456' },
  render: (args) => (
    <form>
      <OneTimeCodeField {...args} />
      <Button type='reset'>Reset</Button>
    </form>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Code' });
    await userEvent.type(input, '{Backspace}');
    await expect(input).toHaveValue('12345');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(input).toHaveValue('123456'));
    await expect(args.onComplete).not.toHaveBeenCalled();
  },
};

export const Alphanumeric: Story = {
  args: {
    label: 'Recovery code',
    characters: 'alphanumeric',
    length: 8,
    defaultValue: 'x7Qm2k',
  },
};

export const WithError: Story = {
  args: {
    defaultValue: '123456',
    errorMessage: 'The code is not correct or has expired',
  },
};

export const Disabled: Story = {
  args: { isDisabled: true, defaultValue: '123' },
};

/** A read-only code cannot be pasted over. */
export const ReadOnly: Story = {
  args: { isReadOnly: true, defaultValue: '480216' },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Code' });
    await userEvent.click(input);
    await userEvent.paste('654321');
    await expect(input).toHaveValue('480216');
  },
};
