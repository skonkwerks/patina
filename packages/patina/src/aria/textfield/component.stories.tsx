import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';

import { InfoButton } from '../../composites/infobutton/index.js';
import { TEXT_CONTRAST } from '../../internal/contrast.testing.js';
import { fieldBoxLook } from '../../internal/field.testing.js';
import { TRANSPARENT } from '../../internal/itemstate.testing.js';
import { TextField } from './index.js';

const meta = {
  title: 'Aria/TextField',
  component: TextField,
  args: { label: 'Project name', placeholder: 'My project' },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithValue: Story = { args: { defaultValue: 'Patina' } };

/** The description stands under the label and above the input, and describes the input. */
export const WithDescription: Story = {
  args: { description: 'Shown to everyone on your team.' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('textbox', { name: 'Project name' }),
    ).toHaveAccessibleDescription('Shown to everyone on your team.');
  },
};

/**
 * A field the person may leave empty: the app's words follow the label, quieter, and are read with
 * it. The field's validation is unchanged; whether it may be left empty is `isRequired`.
 */
export const Optional: Story = {
  args: { optionalText: '(optional)' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('textbox', { name: 'Project name (optional)' }),
    ).toBeInTheDocument();
  },
};

/** A caller's error: the field is marked invalid and the message shows under it. */
export const WithError: Story = {
  args: {
    defaultValue: 'x',
    errorMessage: 'A name needs at least three characters.',
  },
};

/** Required: its error shows when a form around it is submitted empty (see Aria/Form). */
export const Required: Story = { args: { isRequired: true } };

export const Disabled: Story = {
  args: { isDisabled: true, defaultValue: 'Patina' },
};

/**
 * A read-only field above an editable one, each labeled for what it is: the read-only box is
 * shaded, with a faint edge, the arrow pointer and no caret (and, in the dark mode, quieter text),
 * so it does not read as a place to type, and its value stays readable, to be read, selected and
 * copied.
 */
export const ReadOnly: Story = {
  args: { label: 'Read-only', isReadOnly: true, defaultValue: 'Patina' },
  render: (args) => (
    <div className='flex flex-col gap-4'>
      <TextField {...args} />
      <TextField label='Editable, for comparison' defaultValue='Patina' />
    </div>
  ),
  play: async ({ canvas }) => {
    const readOnly = fieldBoxLook(
      canvas.getByRole('textbox', { name: 'Read-only' }),
    );
    const editable = fieldBoxLook(
      canvas.getByRole('textbox', { name: 'Editable, for comparison' }),
    );
    await expect(readOnly.textContrast).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    await expect(readOnly.fill).not.toBe(editable.fill);
    await expect(readOnly.edge).not.toBe(editable.edge);
    await expect(readOnly.cursor).toBe('default');
    await expect(editable.cursor).not.toBe('default');
    await expect(readOnly.caret).toBe(TRANSPARENT);
    await expect(editable.caret).not.toBe(TRANSPARENT);
  },
};

/**
 * The same pair in the dark mode, where the theme's shade is slight: the read-only value is also
 * quieter than the editable one (`input-readonly-foreground`), and still readable.
 */
export const ReadOnlyInDarkMode: Story = {
  args: { label: 'Read-only', isReadOnly: true, defaultValue: 'Patina' },
  render: (args) => (
    <div className='dark bg-surface flex flex-col gap-4 p-4'>
      <TextField {...args} />
      <TextField label='Editable, for comparison' defaultValue='Patina' />
    </div>
  ),
  play: async ({ canvas }) => {
    const readOnly = fieldBoxLook(
      canvas.getByRole('textbox', { name: 'Read-only' }),
    );
    const editable = fieldBoxLook(
      canvas.getByRole('textbox', { name: 'Editable, for comparison' }),
    );
    await expect(readOnly.text).not.toBe(editable.text);
    await expect(readOnly.textContrast).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  },
};

/** Read-only with an error: the box keeps the invalid edge, in the error's color. */
export const ReadOnlyWithError: Story = {
  args: {
    label: 'Read-only, with an error',
    isReadOnly: true,
    defaultValue: 'Patina',
    errorMessage: 'This name is taken by another project.',
  },
  play: async ({ canvas }) => {
    await expect(
      getComputedStyle(
        canvas.getByRole('textbox', { name: 'Read-only, with an error' }),
      ).borderTopColor,
    ).toBe(
      getComputedStyle(
        canvas.getByText('This name is taken by another project.'),
      ).color,
    );
  },
};

/** A key longer than a field in a side panel can show. */
const LONG_KEY = 'pat_2KMNVDgfNM6lpzevmlkYf8mnfqeDVl000000000000000000000';

/**
 * A value too long for the field, at a side panel's width: it ends in an ellipsis while the field
 * does not have the focus, editable or read-only. While the person edits or selects in it, a
 * browser may clip the text instead, so the caret can move through all of it (Chromium does).
 */
export const LongValue: Story = {
  render: () => (
    <div className='flex w-96 flex-col gap-4'>
      <TextField label='Editable' defaultValue={LONG_KEY} />
      <TextField label='Read-only' defaultValue={LONG_KEY} isReadOnly />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ['Editable', 'Read-only']) {
      const input = canvas.getByRole('textbox', { name });
      await expect(input.scrollWidth).toBeGreaterThan(input.clientWidth);
      await expect(getComputedStyle(input).textOverflow).toBe('ellipsis');
    }
  },
};

/** An info control beside the label, outside the label itself, such as one that opens the help. */
export const WithInfo: Story = {
  args: {
    optionalText: '(optional)',
    info: <InfoButton aria-label='About project names' />,
    description: 'Shown to everyone on your team.',
  },
};

/** No visible label, as in a toolbar: the field carries `aria-label`. */
export const WithoutVisibleLabel: Story = {
  args: { label: undefined, 'aria-label': 'Project name' },
};

export const Password: Story = {
  args: { label: 'Password', type: 'password', placeholder: undefined },
};

/** Controlled, with an error that follows the value as it is typed. */
export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState('');
    return (
      <TextField
        {...args}
        value={value}
        onChange={setValue}
        errorMessage={
          value.length > 0 && value.length < 3
            ? 'A name needs at least three characters.'
            : undefined
        }
      />
    );
  },
};

/**
 * A passphrase typed twice: the repeated entry's `validate` reads the first entry, which it lists
 * as its `validationDependencies`. Its error shows when it is left unequal, and clears as soon as
 * the first entry is changed to match it, while the focus is still in the first entry.
 */
export const RepeatedEntry: Story = {
  render: function Render() {
    const [passphrase, setPassphrase] = useState('');
    const [repeated, setRepeated] = useState('');
    return (
      <div className='flex w-80 flex-col gap-3'>
        <TextField
          label='New passphrase'
          type='password'
          value={passphrase}
          onChange={setPassphrase}
        />
        <TextField
          label='Repeat the new passphrase'
          type='password'
          value={repeated}
          onChange={setRepeated}
          validate={(value) =>
            value === passphrase
              ? undefined
              : 'Type the same new passphrase twice.'
          }
          validationDependencies={[passphrase]}
        />
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByLabelText('New passphrase');
    const repeated = canvas.getByLabelText('Repeat the new passphrase');
    await userEvent.type(first, 'tiles of patina');
    await userEvent.type(repeated, 'tiles of patin');
    await userEvent.tab();
    await expect(repeated).toHaveAttribute('aria-invalid', 'true');
    await expect(
      canvas.getByText('Type the same new passphrase twice.'),
    ).toBeVisible();

    await userEvent.click(first);
    await userEvent.keyboard('{Backspace}');
    await expect(first).toHaveFocus();
    await expect(repeated).not.toHaveAttribute('aria-invalid');
    await expect(
      canvas.queryByText('Type the same new passphrase twice.'),
    ).toBeNull();
  },
};
