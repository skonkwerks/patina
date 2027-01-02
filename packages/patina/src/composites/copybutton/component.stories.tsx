import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, spyOn, waitFor } from 'storybook/test';

import { Button } from '../../aria/button/index.js';
import { CopyButton } from './index.js';

const meta = {
  title: 'Composites/CopyButton',
  component: CopyButton,
  args: {
    value: 'SO-1041',
    'aria-label': 'Copy order number',
    onCopy: fn(),
    onCopyError: fn(),
  },
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Copies the value and says so, then shows the copy icon again. */
export const Default: Story = {
  render: (args) => (
    <p className='flex items-center gap-1 text-sm'>
      SO-1041
      <CopyButton {...args} />
    </p>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const write = spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Copy order number' }),
    );
    await waitFor(() =>
      expect(canvas.getByRole('status')).toHaveTextContent('Copied'),
    );
    await expect(write).toHaveBeenCalledWith('SO-1041');
    await expect(args.onCopy).toHaveBeenCalledOnce();
    await expect(args.onCopyError).not.toHaveBeenCalled();
    await waitFor(
      () => expect(canvas.getByRole('status')).toBeEmptyDOMElement(),
      { timeout: 4000 },
    );
  },
};

/** The browser refuses: the button says so, and the application gets the error. */
export const Refused: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const refusal = new DOMException('Denied', 'NotAllowedError');
    spyOn(navigator.clipboard, 'writeText').mockRejectedValue(refusal);
    await userEvent.click(canvas.getByRole('button'));
    await waitFor(() =>
      expect(canvas.getByRole('status')).toHaveTextContent('Could not copy'),
    );
    await expect(args.onCopyError).toHaveBeenCalledWith(refusal);
    await expect(args.onCopy).not.toHaveBeenCalled();
  },
};

/** Copied again at once, the result is announced again. Another value starts without a result. */
export const AgainAndAnotherValue: Story = {
  render: function Render(args) {
    const [value, setValue] = useState('SO-1041');
    return (
      <div className='flex items-center gap-2'>
        <CopyButton {...args} value={value} />
        <Button onPress={() => setValue('SO-1042')}>Next order</Button>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    const copy = canvas.getByRole('button', { name: 'Copy order number' });
    await userEvent.click(copy);
    const first = await canvas.findByText('Copied');
    await userEvent.click(copy);
    await waitFor(() => expect(first).not.toBeInTheDocument());
    await expect(canvas.getByRole('status')).toHaveTextContent('Copied');
    await userEvent.click(canvas.getByRole('button', { name: 'Next order' }));
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();
  },
};

/** Without a label, the name is the `copyButton.copyLabel` message. */
export const DefaultName: Story = {
  args: { 'aria-label': undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Copy' })).toBeVisible();
  },
};
