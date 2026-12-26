import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import { pressTab } from '../../internal/keyboard.testing.js';
import { Button } from '../button/index.js';
import { type ColorLabel, ColorLabelPicker } from './index.js';

/** A photo tool's seven labels. */
const labels: readonly ColorLabel[] = [
  { id: 'red', name: 'Red', color: 'var(--label-red)' },
  { id: 'orange', name: 'Orange', color: '#f76b15' },
  { id: 'yellow', name: 'Yellow', color: '#ffc53d' },
  { id: 'green', name: 'Green', color: '#30a46c' },
  { id: 'blue', name: 'Blue', color: '#0090ff' },
  { id: 'pink', name: 'Pink', color: '#d6409f' },
  { id: 'purple', name: 'Purple', color: 'oklch(55% 0.2 300)' },
];

const nameOf = (id: string | null) =>
  labels.find((label) => label.id === id)?.name ?? 'none';

/** A photo's label, and the line that says which it is, after a control. */
const LabeledPhoto = () => {
  const [label, setLabel] = useState<string | null>(null);
  return (
    // The page's own category hue for red, as an app's theme would set it.
    <div className='flex flex-col items-start gap-3 [--label-red:#e5484d]'>
      <Button>Before</Button>
      <ColorLabelPicker
        aria-label='Color label'
        labels={labels}
        value={label}
        onChange={setLabel}
        noneLabel='None'
        size='sm'
      />
      <p className='text-canvas-foreground text-sm'>{`Label: ${nameOf(label)}`}</p>
    </div>
  );
};

const meta = {
  title: 'Aria/Color/ColorLabelPicker',
  component: ColorLabelPicker,
  args: {
    'aria-label': 'Color label',
    labels,
    value: null,
    onChange: () => undefined,
    noneLabel: 'None',
  },
} satisfies Meta<typeof ColorLabelPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * One Tab stop: the arrow keys move between the items, Enter or Space chooses one, and typing a
 * label's first letters moves to it. The first item is none; choosing it clears the label, from
 * the keyboard as from the pointer, and choosing the chosen label again keeps it. The chosen item
 * is framed. A label's color is CSS, drawn as given: Red is a custom property the story's page
 * sets, as an app's category hue would be, and Purple an `oklch()` color.
 */
export const Default: Story = {
  render: () => <LabeledPhoto />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const document = canvasElement.ownerDocument;
    const picker = canvas.getByRole('listbox', { name: 'Color label' });
    const option = (name: string) =>
      within(picker).getByRole('option', { name });
    const said = () => canvas.getByText(/^Label:/);
    await expect(within(picker).getAllByRole('option')).toHaveLength(8);
    await expect(option('None')).toHaveAttribute('aria-selected', 'true');

    // React Aria gives the focus to the chosen item once the list has it.
    pressTab(document);
    pressTab(document);
    await waitFor(() => expect(option('None')).toHaveFocus());
    await userEvent.keyboard('{ArrowRight}');
    await expect(option('Red')).toHaveFocus();
    await expect(said()).toHaveTextContent('Label: none');
    await userEvent.keyboard('{Enter}');
    await expect(said()).toHaveTextContent('Label: Red');
    await expect(option('Red')).toHaveAttribute('aria-selected', 'true');
    await expect(option('None')).toHaveAttribute('aria-selected', 'false');
    await expect(option('Red').querySelector('.outline-white')).not.toBe(null);

    // Choosing the chosen label again keeps it.
    await userEvent.keyboard(' ');
    await expect(said()).toHaveTextContent('Label: Red');
    await expect(option('Red')).toHaveAttribute('aria-selected', 'true');

    // Typing a name's first letters moves to it.
    await userEvent.keyboard('gr');
    await expect(option('Green')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(said()).toHaveTextContent('Label: Green');

    // None, from the keyboard alone.
    await userEvent.keyboard('{Home}');
    await expect(option('None')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(said()).toHaveTextContent('Label: none');

    // With the pointer: a double click keeps the label; None clears it.
    await userEvent.dblClick(option('Blue'));
    await expect(said()).toHaveTextContent('Label: Blue');
    await userEvent.click(option('None'));
    await expect(said()).toHaveTextContent('Label: none');

    // Every item is a swatch of the control scale, 28px at `sm`.
    for (const each of within(picker).getAllByRole('option')) {
      const { width, height } = each.getBoundingClientRect();
      await expect([width, height]).toEqual([28, 28]);
    }
    // A custom property draws its color, as any CSS color does.
    const red = option('Red').firstElementChild;
    await expect(red && getComputedStyle(red).backgroundImage).not.toBe('none');
    const purple = option('Purple').firstElementChild;
    await expect(purple && getComputedStyle(purple).backgroundImage).toContain(
      'oklch',
    );
  },
};

/**
 * In a box too narrow for one row, the labels wrap, and the arrow keys follow the rows as drawn:
 * Right on the last label of a row goes on to the first of the next, Left comes back, and Down and
 * Up move to the label below or above.
 */
export const Wrapped: Story = {
  args: { size: 'sm' },
  render: (args) => (
    <div className='w-40 [--label-red:#e5484d]'>
      <ColorLabelPicker {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const picker = canvas.getByRole('listbox', { name: 'Color label' });
    const option = (name: string) =>
      within(picker).getByRole('option', { name });
    const box = (name: string) => option(name).getBoundingClientRect();
    // Two rows of four: Yellow ends the first, and Green starts the second, with Blue below Red.
    await expect(box('Green').top).toBeGreaterThan(box('Yellow').top);
    await expect(box('Green').left).toBe(box('None').left);
    await expect(box('Blue').left).toBe(box('Red').left);

    pressTab(canvasElement.ownerDocument);
    await waitFor(() => expect(option('None')).toHaveFocus());
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    await expect(option('Yellow')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(option('Green')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(option('Yellow')).toHaveFocus();

    await userEvent.keyboard('{Home}{ArrowRight}');
    await expect(option('Red')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(option('Blue')).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(option('Red')).toHaveFocus();
  },
};
