import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';

import { FilePickerButton } from '../../composites/filepicker/index.js';
import { readDroppedFiles } from '../../internal/droppedfiles.js';
import { DropTarget } from './index.js';

const meta = {
  title: 'Aria/DropTarget',
  component: DropTarget,
  args: { 'aria-label': 'Drop a cover image' },
} satisfies Meta<typeof DropTarget>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A cover image that takes a dropped file, with its own button to choose one instead. */
const CoverDrop = ({ isDisabled = false }: { isDisabled?: boolean }) => {
  const [name, setName] = useState<string>();
  return (
    <DropTarget
      aria-label='Drop a cover image'
      isDisabled={isDisabled}
      getDropOperation={() => 'copy'}
      onDrop={(event) => {
        void readDroppedFiles(event.items, false).then((read) => {
          if ('files' in read) {
            setName(read.files[0]?.name);
          }
        });
      }}
      className='inline-flex'
    >
      <div className='bg-surface border-surface-border flex w-64 flex-col items-center gap-3 rounded-lg border p-4'>
        <div className='bg-neutral text-neutral-foreground flex h-24 w-full items-center justify-center rounded-md text-sm'>
          {name ?? 'No cover'}
        </div>
        <FilePickerButton
          label='Choose cover'
          size='sm'
          allowsMultiple={false}
          isDisabled={isDisabled}
          acceptedFileTypes={['image/*']}
          onFiles={(files) => setName(files[0]?.name)}
        />
      </div>
    </DropTarget>
  );
};

/** Drop an image on the card: an outline shows while a drag is over it. */
export const Default: Story = {
  render: () => <CoverDrop />,
};

export const Disabled: Story = {
  render: () => <CoverDrop isDisabled />,
};

/**
 * Tab reaches React Aria's hidden drop button first, the target of a keyboard drop or a paste: the
 * surface draws the shared focus ring while it has the focus, and gives it up as Tab moves on to
 * the card's own button.
 */
export const FocusRing: Story = {
  render: () => <CoverDrop />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const choose = canvas.getByRole('button', { name: 'Choose cover' });
    // React Aria names its hidden drop button by the target's `aria-label`; the surface is the
    // nearest React Aria element around it.
    const dropButton = canvas.getByRole('button', {
      name: 'Drop a cover image',
    });
    const surface = dropButton.closest('[data-rac]');
    if (!(surface instanceof HTMLElement)) {
      throw new Error('The drop button stands in no drop surface.');
    }
    const ring = canvasElement.ownerDocument.createElement('div');
    ring.className = 'outline-focus-ring';
    canvasElement.append(ring);
    const ringColor = getComputedStyle(ring).outlineColor;
    ring.remove();

    await userEvent.tab();
    await expect(dropButton).toHaveFocus();
    await waitFor(() =>
      expect(getComputedStyle(surface).outlineWidth).toBe('2px'),
    );
    await expect(getComputedStyle(surface).outlineColor).toBe(ringColor);

    await userEvent.tab();
    await expect(choose).toHaveFocus();
    await waitFor(() =>
      expect(getComputedStyle(surface).outlineWidth).toBe('0px'),
    );
  },
};
