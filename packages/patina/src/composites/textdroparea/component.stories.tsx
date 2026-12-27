import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';

import {
  dragData,
  dropWhereAccepted,
  REACT_ARIA_ITEMS_TYPE,
} from '../../internal/dragdrop.testing.js';
import { TextDropArea } from './index.js';

const meta = {
  title: 'Composites/TextDropArea',
  component: TextDropArea,
  args: {
    label: 'Description',
    placeholder: 'What is this project about?',
    dropType: 'text/plain',
    onTextDrop: () => undefined,
    dropErrorMessage: 'The dropped text could not be read.',
    dropRefusedMessage: 'Drop a single piece of plain text.',
  },
} satisfies Meta<typeof TextDropArea>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Drag plain text onto the field to append it. A plain `TextArea` takes no drop. */
export const Default: Story = {
  render: function Render(args) {
    const [value, setValue] = useState('');
    return (
      <TextDropArea
        {...args}
        value={value}
        onChange={setValue}
        description='Drop plain text here to append it.'
        dropType='text/plain'
        onTextDrop={(text) => setValue((current) => current + text)}
        dropErrorMessage='The dropped text could not be read.'
        dropRefusedMessage='Drop a single piece of plain text.'
      />
    );
  },
  play: async ({ canvas }) => {
    const area = canvas.getByRole('textbox', { name: 'Description' });
    // React Aria names its hidden drop button by the target's `aria-label`, the field's label; the
    // drop target is the nearest React Aria element around it.
    const target = canvas
      .getByRole('button', { name: 'Description' })
      .closest('[data-rac]');
    if (target === null) {
      throw new Error('The field stands in no drop target.');
    }
    const text = dragData();
    text.setData('text/plain', 'A field guide.');
    await expect(dropWhereAccepted(target, text)).toBe(true);
    await waitFor(() => expect(area).toHaveValue('A field guide.'));
    // A drag of another kind is refused on `dragover`, so nothing drops and nothing is said.
    const html = dragData();
    html.setData('text/html', '<p>A page</p>');
    await expect(dropWhereAccepted(target, html)).toBe(false);
    await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
    // Two pieces of text in one drag, as another React Aria list drags them, are taken on
    // `dragover` and refused on the drop, which says why and inserts nothing.
    const two = dragData();
    // React Aria writes each type's items joined by a line, and the items themselves in its own
    // type.
    two.setData('text/plain', 'One\nTwo');
    two.setData(
      REACT_ARIA_ITEMS_TYPE,
      JSON.stringify([{ 'text/plain': 'One' }, { 'text/plain': 'Two' }]),
    );
    await expect(dropWhereAccepted(target, two)).toBe(true);
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      'Drop a single piece of plain text.',
    );
    await expect(area).toHaveValue('A field guide.');
  },
};
