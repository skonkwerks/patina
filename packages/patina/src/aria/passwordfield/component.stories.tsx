import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';

import { Button } from '../button/index.js';
import { Form } from '../form/index.js';
import { PasswordField } from './index.js';

const meta = {
  title: 'Aria/PasswordField',
  component: PasswordField,
  args: { label: 'Password', className: 'w-72' },
} satisfies Meta<typeof PasswordField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The toggle shows the characters and hides them again, and keeps its name both ways. */
export const ShowsThePassword: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('Password');
    await userEvent.type(input, 'correct horse');
    await expect(input).toHaveAttribute('type', 'password');
    await expect(input).toHaveAttribute('autocomplete', 'current-password');
    // By the keyboard: the toggle is the next Tab stop.
    await userEvent.tab();
    const toggle = canvas.getByRole('button', { name: 'Show password' });
    await expect(toggle).toHaveFocus();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.keyboard('{Enter}');
    await expect(input).toHaveAttribute('type', 'text');
    await expect(input).toHaveAttribute('spellcheck', 'false');
    await expect(input).toHaveValue('correct horse');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(toggle).toHaveAccessibleName('Show password');
    await userEvent.click(toggle);
    await expect(input).toHaveAttribute('type', 'password');
  },
};

const SignIn = () => {
  const [sent, setSent] = useState('nothing');
  return (
    <Form
      className='w-72'
      onSubmit={() => setSent('the password')}
      actions={
        <Button type='submit' variant='solid' tone='primary'>
          Sign in
        </Button>
      }
    >
      <PasswordField label='Password' isRequired />
      <p role='status' className='text-sm'>
        Sent: {sent}
      </p>
    </Form>
  );
};

/** Submitted empty, the field says so; submitted with the password shown, it hides it again. */
export const HidesItOnSubmit: Story = {
  render: () => <SignIn />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('Password');
    const submit = canvas.getByRole('button', { name: 'Sign in' });
    await userEvent.click(submit);
    await waitFor(() => expect(input).toBeInvalid());
    await expect(canvas.getByText('Sent: nothing')).toBeVisible();
    await userEvent.type(input, 'correct horse');
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show password' }),
    );
    await expect(input).toHaveAttribute('type', 'text');
    await userEvent.click(submit);
    await expect(canvas.getByText('Sent: the password')).toBeVisible();
    await expect(input).toHaveAttribute('type', 'password');
  },
};

export const WithError: Story = {
  args: {
    defaultValue: 'horse',
    errorMessage: 'The password is not correct',
  },
};

export const Disabled: Story = {
  args: { isDisabled: true, defaultValue: 'correct horse' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: 'Show password' }),
    ).toBeDisabled();
  },
};

/** A read-only password can still be shown. */
export const ReadOnly: Story = {
  args: { isReadOnly: true, defaultValue: 'correct horse' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show password' }),
    );
    await expect(canvas.getByLabelText('Password')).toHaveAttribute(
      'type',
      'text',
    );
  },
};
