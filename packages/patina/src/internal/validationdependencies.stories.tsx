import { parseDate, parseTime } from '@internationalized/date';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import { Button } from '../aria/button/index.js';
import { ColorField } from '../aria/color/index.js';
import { ComboBox } from '../aria/combobox/index.js';
import { DateField } from '../aria/datefield/index.js';
import { DatePicker } from '../aria/datepicker/index.js';
import { DateRangePicker } from '../aria/daterangepicker/index.js';
import { Form } from '../aria/form/index.js';
import { ListBoxItem } from '../aria/listbox/index.js';
import { NumberField } from '../aria/numberfield/index.js';
import { OneTimeCodeField } from '../aria/onetimecodefield/index.js';
import { PasswordField } from '../aria/passwordfield/index.js';
import { TextArea } from '../aria/textarea/index.js';
import { TextField } from '../aria/textfield/index.js';
import { TimeField } from '../aria/timefield/index.js';

/** Every field whose shown error follows its value, by its label in the story. */
const names = [
  'Text field',
  'Text area',
  'Number field',
  'Color field',
  'Date field',
  'Time field',
  'Date picker',
  'Date range picker',
  'Combo box',
  'Password field',
  'Code field',
] as const;

/** The error a field shows while the limit stands. */
const overTheLimit = (name: string) => `${name} is over the limit.`;

/**
 * Each field with a value, judged by a `validate` that reads the form's limit besides the field's
 * value, which it lists as its `validationDependencies`.
 */
const ValidationDependencies = () => {
  const [isLimited, setIsLimited] = useState(true);
  const props = (name: (typeof names)[number]) => ({
    label: name,
    validate: () => (isLimited ? overTheLimit(name) : undefined),
    validationDependencies: [isLimited],
  });
  return (
    <Form
      className='w-80'
      onSubmit={() => undefined}
      actions={
        <>
          <Button onPress={() => setIsLimited(false)}>Lift the limit</Button>
          <Button onPress={() => setIsLimited(true)}>Set the limit</Button>
          <Button type='submit' variant='solid' tone='primary'>
            Save
          </Button>
        </>
      }
    >
      <p className='text-sm'>
        {isLimited ? 'The limit stands.' : 'The limit is lifted.'}
      </p>
      <TextField {...props('Text field')} defaultValue='Patina' />
      <TextArea {...props('Text area')} defaultValue='A note.' rows={2} />
      <NumberField {...props('Number field')} defaultValue={5} />
      <ColorField {...props('Color field')} defaultValue='#1e66f5' />
      <DateField
        {...props('Date field')}
        defaultValue={parseDate('2026-11-18')}
      />
      <TimeField {...props('Time field')} defaultValue={parseTime('14:45')} />
      <DatePicker
        {...props('Date picker')}
        defaultValue={parseDate('2026-11-18')}
      />
      <DateRangePicker
        {...props('Date range picker')}
        defaultValue={{
          start: parseDate('2026-11-10'),
          end: parseDate('2026-11-13'),
        }}
      />
      <ComboBox
        {...props('Combo box')}
        noMatchesLabel='No regions match'
        defaultValue='north'
      >
        <ListBoxItem id='north'>North</ListBoxItem>
      </ComboBox>
      <PasswordField {...props('Password field')} defaultValue='patina' />
      <OneTimeCodeField {...props('Code field')} defaultValue='123456' />
    </Form>
  );
};

const meta = {
  title: 'Contract/Validation dependencies',
  component: ValidationDependencies,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ValidationDependencies>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A field's shown error follows the values its `validate` reads besides its own
 * (`validationDependencies`): Save shows every field's error; lifting the limit, outside the
 * fields, clears every one at once, without a field being focused and left; setting the limit again
 * shows none, since a field showing no error is left alone until the next Save.
 */
export const FollowsWhatValidateReads: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    for (const name of names) {
      await waitFor(async () => {
        await expect(
          canvas.getByText(overTheLimit(name)),
          `${name}, saved`,
        ).toBeVisible();
      });
    }

    await userEvent.click(
      canvas.getByRole('button', { name: 'Lift the limit' }),
    );
    await expect(canvas.getByText('The limit is lifted.')).toBeVisible();
    for (const name of names) {
      await waitFor(async () => {
        await expect(
          canvas.queryByText(overTheLimit(name)),
          `${name}, the limit lifted`,
        ).toBeNull();
      });
    }

    await userEvent.click(
      canvas.getByRole('button', { name: 'Set the limit' }),
    );
    await expect(canvas.getByText('The limit stands.')).toBeVisible();
    for (const name of names) {
      await expect(
        canvas.queryByText(overTheLimit(name)),
        `${name}, the limit set again`,
      ).toBeNull();
    }

    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    for (const name of names) {
      await waitFor(async () => {
        await expect(
          canvas.getByText(overTheLimit(name)),
          `${name}, saved again`,
        ).toBeVisible();
      });
    }
  },
};

/** Fields the app gives no value, each with what a person enters to fix it. */
const entries = [
  ['Text field', 'Patina'],
  ['Text area', 'A note.'],
  ['Password field', 'correct horse'],
  ['Date field', '11182026'],
  ['Time field', '0245p'],
  ['Date picker', '11182026'],
] as const;

/**
 * An error in a field the app gives no value clears as the person enters the fix, before the field
 * loses the focus: cleared by the press of Save, it would move Save from under the pointer.
 */
export const FollowsWhatIsEntered: Story = {
  render: () => (
    <Form
      className='w-80'
      onSubmit={() => undefined}
      actions={<Button type='submit'>Save</Button>}
    >
      <TextField label='Text field' isRequired />
      <TextArea label='Text area' isRequired rows={2} />
      <PasswordField label='Password field' isRequired />
      <DateField label='Date field' isRequired />
      <TimeField label='Time field' isRequired />
      <DatePicker label='Date picker' isRequired />
    </Form>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const errors = () =>
      canvasElement.querySelectorAll('[slot="errorMessage"]').length;
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(errors()).toBe(entries.length));
    for (const [position, [name, text]] of entries.entries()) {
      const control =
        name.startsWith('Date') || name.startsWith('Time')
          ? within(canvas.getByRole('group', { name })).getAllByRole(
              'spinbutton',
            )[0]
          : canvas.getByLabelText(name);
      if (control === undefined) {
        throw new Error(`${name} has nothing to type in`);
      }
      await userEvent.click(control);
      await userEvent.keyboard(text);
      await waitFor(() =>
        expect(errors(), name).toBe(entries.length - position - 1),
      );
    }
  },
};
