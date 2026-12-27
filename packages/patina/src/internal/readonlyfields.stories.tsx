import { parseDate, parseTime } from '@internationalized/date';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { ColorField } from '../aria/color/index.js';
import { ComboBox } from '../aria/combobox/index.js';
import { DateField } from '../aria/datefield/index.js';
import { DatePicker } from '../aria/datepicker/index.js';
import { DateRangePicker } from '../aria/daterangepicker/index.js';
import { ListBoxItem } from '../aria/listbox/index.js';
import { NumberField } from '../aria/numberfield/index.js';
import { SearchField } from '../aria/searchfield/index.js';
import { TextArea } from '../aria/textarea/index.js';
import { TextField } from '../aria/textfield/index.js';
import { TimeField } from '../aria/timefield/index.js';
import {
  Token,
  TokenField,
  TokenFieldValue,
} from '../aria/tokenfield/index.js';
import { TEXT_CONTRAST } from './contrast.testing.js';
import { fieldBoxLook } from './field.testing.js';
import { TRANSPARENT } from './itemstate.testing.js';

/** The queries of a play's canvas these stories use. */
type Canvas = {
  getByRole: (role: string, options: { name: string }) => HTMLElement;
  getAllByRole: (role: string, options: { name: RegExp }) => HTMLElement[];
};

/** Where a field's box is and the element that holds its value, found by the field's name. */
type Locate = (
  canvas: Canvas,
  name: string,
) => { box: HTMLElement; text: HTMLElement };

/** A field whose box is the element that holds its value: an input, a text area, a token input. */
const itself =
  (role: 'textbox'): Locate =>
  (canvas, name) => {
    const box = canvas.getByRole(role, { name });
    return { box, text: box };
  };

/** A field whose box is the group around its input: a search, number or combo box field. */
const aroundInput =
  (role: 'searchbox' | 'textbox' | 'combobox'): Locate =>
  (canvas, name) => {
    const text = canvas.getByRole(role, { name });
    const box = text.parentElement;
    if (box === null) {
      throw new Error(`No box around ${name}.`);
    }
    return { box, text };
  };

/** A date or a time: the box is the group around its segments, whose first holds a value. */
const aroundSegments: Locate = (canvas, name) => {
  const [text] = canvas.getAllByRole('spinbutton', {
    name: new RegExp(name),
  });
  const box = text?.closest<HTMLElement>('[role="group"]');
  if (text === undefined || box === null || box === undefined) {
    throw new Error(`No segments in a box for ${name}.`);
  }
  return { box, text };
};

/** Every field that can be read-only, by its name in the stories, with how to find its parts. */
const fields: { name: string; locate: Locate }[] = [
  { name: 'Text field', locate: itself('textbox') },
  { name: 'Text area', locate: itself('textbox') },
  { name: 'Search field', locate: aroundInput('searchbox') },
  { name: 'Number field', locate: aroundInput('textbox') },
  { name: 'Color field', locate: itself('textbox') },
  { name: 'Date field', locate: aroundSegments },
  { name: 'Time field', locate: aroundSegments },
  { name: 'Date picker', locate: aroundSegments },
  { name: 'Date range picker', locate: aroundSegments },
  { name: 'Combo box', locate: aroundInput('combobox') },
  { name: 'Token field', locate: itself('textbox') },
];

/** Each field with a value, read-only or editable, named `{field} {id}`. */
const Fields = ({ id, isReadOnly }: { id: string; isReadOnly: boolean }) => (
  <div className='flex flex-col gap-3'>
    <TextField
      label={`Text field ${id}`}
      defaultValue='Patina'
      isReadOnly={isReadOnly}
    />
    <TextArea
      label={`Text area ${id}`}
      defaultValue='A note.'
      rows={2}
      isReadOnly={isReadOnly}
    />
    <SearchField
      label={`Search field ${id}`}
      defaultValue='tiles'
      isReadOnly={isReadOnly}
    />
    <NumberField
      label={`Number field ${id}`}
      defaultValue={5}
      isReadOnly={isReadOnly}
    />
    <ColorField
      label={`Color field ${id}`}
      defaultValue='#1e66f5'
      isReadOnly={isReadOnly}
    />
    <DateField
      label={`Date field ${id}`}
      defaultValue={parseDate('2026-11-18')}
      isReadOnly={isReadOnly}
    />
    <TimeField
      label={`Time field ${id}`}
      defaultValue={parseTime('14:45')}
      isReadOnly={isReadOnly}
    />
    <DatePicker
      label={`Date picker ${id}`}
      defaultValue={parseDate('2026-11-18')}
      isReadOnly={isReadOnly}
    />
    <DateRangePicker
      label={`Date range picker ${id}`}
      defaultValue={{
        start: parseDate('2026-11-10'),
        end: parseDate('2026-11-13'),
      }}
      isReadOnly={isReadOnly}
    />
    <ComboBox
      label={`Combo box ${id}`}
      noMatchesLabel='No regions match'
      defaultValue='north'
      isReadOnly={isReadOnly}
    >
      <ListBoxItem id='north'>North</ListBoxItem>
    </ComboBox>
    <TokenField
      label={`Token field ${id}`}
      defaultValue={
        new TokenFieldValue([
          { type: 'text', text: 'Thanks ' },
          { type: 'token', text: '@sam' },
        ])
      }
      isReadOnly={isReadOnly}
    >
      {(segment) => <Token>{segment.text}</Token>}
    </TokenField>
  </div>
);

const modes = ['light', 'dark'] as const;

/**
 * Every field read-only beside its editable self, on a surface, in the light mode and, inside
 * `.dark`, in the dark mode.
 */
const ReadOnlyFields = () => (
  <div className='flex flex-col gap-4'>
    {modes.map((mode) => (
      <div
        key={mode}
        className={`${mode === 'dark' ? 'dark' : ''} bg-surface grid grid-cols-2 gap-4 rounded-md p-3`}
      >
        <Fields id={`${mode} read-only`} isReadOnly />
        <Fields id={`${mode} editable`} isReadOnly={false} />
      </div>
    ))}
  </div>
);

const meta = {
  title: 'Contract/Read-only fields',
  component: ReadOnlyFields,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ReadOnlyFields>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The opacity of each control inside a field's box (a clear control, a chevron, a stepper). */
const opacities = (box: HTMLElement) =>
  [...box.querySelectorAll('button')].map(
    (button) => getComputedStyle(button).opacity,
  );

/**
 * Every field that can be read-only draws the read-only box when it is (`fieldBoxStyles`): a
 * shaded fill and a faint edge apart from its editable self, the arrow pointer and no caret over
 * its value, and the value readable (4.5:1) on the shade; in the dark mode, where the theme's shade
 * is slight, the value is quieter than the editable one. The controls inside a read-only box, which
 * React Aria disables, are drawn disabled; an editable field's are not.
 */
export const LookReadOnly: Story = {
  // It draws both modes itself, so it runs in the light run alone (`BOTH_MODES_TAG`).
  tags: ['both-modes'],
  play: async ({ canvas }) => {
    for (const mode of modes) {
      for (const { name, locate } of fields) {
        const label = `${name} ${mode}`;
        const readOnly = locate(canvas, `${label} read-only`);
        const editable = locate(canvas, `${label} editable`);
        const readOnlyLook = fieldBoxLook(readOnly.box, readOnly.text);
        const editableLook = fieldBoxLook(editable.box, editable.text);
        await expect(readOnlyLook.fill, label).not.toBe(editableLook.fill);
        await expect(readOnlyLook.edge, label).not.toBe(editableLook.edge);
        await expect(readOnlyLook.cursor, label).toBe('default');
        await expect(readOnlyLook.caret, label).toBe(TRANSPARENT);
        await expect(readOnlyLook.textContrast, label).toBeGreaterThanOrEqual(
          TEXT_CONTRAST,
        );
        if (mode === 'dark') {
          await expect(readOnlyLook.text, label).not.toBe(editableLook.text);
        }
        const readOnlyControls = opacities(readOnly.box);
        await expect(readOnlyControls, label).toHaveLength(
          opacities(editable.box).length,
        );
        await expect(
          readOnlyControls.every((value) => value === '0.5'),
          label,
        ).toBe(true);
        await expect(
          opacities(editable.box).every((value) => value === '1'),
          label,
        ).toBe(true);
      }
    }
  },
};

/**
 * A field both disabled and read-only fades once: its box fades as a disabled field's does, and the
 * clear control and the chevron inside it, which draw no fade of their own then, are not faded a
 * second time (`fieldButtonStyles`). The steppers and the calendar button guard the same way.
 */
export const DisabledReadOnlyFadesOnce: Story = {
  render: () => (
    <div className='flex w-64 flex-col gap-3'>
      <SearchField
        label='Search field disabled read-only'
        defaultValue='tiles'
        isDisabled
        isReadOnly
      />
      <ComboBox
        label='Combo box disabled read-only'
        noMatchesLabel='No regions match'
        defaultValue='north'
        isDisabled
        isReadOnly
      >
        <ListBoxItem id='north'>North</ListBoxItem>
      </ComboBox>
    </div>
  ),
  play: async ({ canvas }) => {
    const fadedOnce = [
      aroundInput('searchbox')(canvas, 'Search field disabled read-only'),
      aroundInput('combobox')(canvas, 'Combo box disabled read-only'),
    ];
    for (const { box } of fadedOnce) {
      await expect(getComputedStyle(box).opacity).toBe('0.5');
      await expect(opacities(box)).toEqual(['1']);
    }
  },
};
