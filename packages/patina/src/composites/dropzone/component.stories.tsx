import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { expect, waitFor } from 'storybook/test';

import { dragData, sendDragEvent } from '../../internal/dragdrop.testing.js';
import type { DropFailureReason } from '../../internal/droppedfiles.js';
import { Alert } from '../alert/index.js';
import { DropZone, type DropZoneProps } from './index.js';

const meta = {
  title: 'Composites/DropZone',
  component: DropZone,
  args: {
    title: 'Drop files here',
    description: 'or choose them',
    chooseLabel: 'Choose files',
    onFiles: () => undefined,
    onDropError: () => undefined,
  },
} satisfies Meta<typeof DropZone>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The zone, and under it the files it received or why a drop gave none. */
const DropZoneWithResult = (args: DropZoneProps) => {
  const [files, setFiles] = useState<string[]>([]);
  const [failure, setFailure] = useState<DropFailureReason>();
  return (
    <div className='flex max-w-md flex-col gap-3'>
      <DropZone
        {...args}
        onFiles={(received) => {
          setFailure(undefined);
          setFiles(received.map((file) => file.name));
        }}
        onDropError={setFailure}
      />
      {failure && (
        <p role='alert' className='text-error text-sm'>
          The drop gave no files: {failure}
        </p>
      )}
      {files.length > 0 && (
        <p className='text-canvas-foreground text-sm'>
          Received: {files.join(', ')}
        </p>
      )}
    </div>
  );
};

/** Drop files on the zone or choose them with its button. */
export const Default: Story = {
  render: (args) => <DropZoneWithResult {...args} />,
};

/** Takes one file: a drop of several reports `too-many`. */
export const SingleFile: Story = {
  args: {
    title: 'Drop a file here',
    chooseLabel: 'Choose a file',
    allowsMultiple: false,
  },
  render: (args) => <DropZoneWithResult {...args} />,
};

/** The picker offers images only; a drop is not limited by it. */
export const ImagesOnly: Story = {
  args: {
    title: 'Drop images here',
    chooseLabel: 'Choose images',
    acceptedFileTypes: ['image/*'],
  },
  render: (args) => <DropZoneWithResult {...args} />,
};

export const Disabled: Story = {
  args: { isDisabled: true },
  render: (args) => <DropZoneWithResult {...args} />,
};

/**
 * The zone, and a drop's failure under it that the person dismisses: the failure's Dismiss goes
 * away with it, so the focus goes back to the zone's button, through the zone's `ref`.
 */
const DropZoneWithDismissedFailure = (args: DropZoneProps) => {
  const zone = useRef<HTMLButtonElement>(null);
  const [failure, setFailure] = useState<DropFailureReason>();
  return (
    <div className='flex max-w-md flex-col gap-3'>
      <DropZone {...args} ref={zone} onDropError={setFailure} />
      {failure && (
        <Alert
          tone='error'
          closeLabel='Dismiss'
          onDismiss={() => {
            setFailure(undefined);
            zone.current?.focus();
          }}
        >
          The drop gave no files: {failure}
        </Alert>
      )}
    </div>
  );
};

/** A drop of text fails; dismissing the failure gives the focus back to the zone's button. */
export const FocusAfterAFailure: Story = {
  render: (args) => <DropZoneWithDismissedFailure {...args} />,
  play: async ({ canvas, userEvent }) => {
    const choose = canvas.getByRole('button', { name: 'Choose files' });
    const zone = choose.closest('div');
    if (zone === null) {
      throw new Error('The Choose button stands in no zone.');
    }
    const dataTransfer = dragData();
    dataTransfer.setData('text/plain', 'Not a file');
    sendDragEvent(zone, 'dragenter', dataTransfer);
    sendDragEvent(zone, 'dragover', dataTransfer);
    sendDragEvent(zone, 'drop', dataTransfer);
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      'no-files',
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
    await waitFor(() =>
      expect(canvas.queryByRole('alert')).not.toBeInTheDocument(),
    );
    await expect(choose).toHaveFocus();
  },
};

/**
 * Tab reaches React Aria's hidden drop button first, the target of a keyboard drop or a paste: the
 * zone draws the shared focus ring while it has the focus, and gives it up as Tab moves on to the
 * zone's Choose button, which draws its own.
 */
export const FocusRing: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const choose = canvas.getByRole('button', { name: 'Choose files' });
    const zone = choose.closest('div');
    if (zone === null) {
      throw new Error('The Choose button stands in no zone.');
    }
    const ring = canvasElement.ownerDocument.createElement('div');
    ring.className = 'outline-focus-ring';
    canvasElement.append(ring);
    const ringColor = getComputedStyle(ring).outlineColor;
    ring.remove();

    await userEvent.tab();
    const dropButton = canvasElement.ownerDocument.activeElement;
    await expect(dropButton).not.toBe(choose);
    await expect(zone.contains(dropButton)).toBe(true);
    await waitFor(() =>
      expect(getComputedStyle(zone).outlineWidth).toBe('2px'),
    );
    await expect(getComputedStyle(zone).outlineColor).toBe(ringColor);

    await userEvent.tab();
    await expect(choose).toHaveFocus();
    await waitFor(() =>
      expect(getComputedStyle(zone).outlineWidth).toBe('0px'),
    );
  },
};
