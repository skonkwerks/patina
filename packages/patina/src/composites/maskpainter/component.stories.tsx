import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fireEvent, fn, waitFor, within } from 'storybook/test';

import { Button } from '../../aria/button/index.js';
import { DialogTrigger } from '../../aria/dialog/index.js';
import { announcerCleared } from '../../internal/liveannouncer.testing.js';
import { gradientPicture } from '../../internal/picture.testing.js';
import { MaskPainter, MaskPainterDialog, type PaintedMask } from './index.js';

const SIZE = { width: 1200, height: 800 };
// An SVG without a width and a height has no size of its own, which a mask takes.
const src = gradientPicture(
  ['#0e7490', '#fde68a'],
  [SIZE.width, SIZE.height],
).replace('%3Csvg', `%3Csvg width='${SIZE.width}' height='${SIZE.height}'`);

const onChange = fn<(mask: PaintedMask) => void>();

const meta = {
  title: 'Composites/MaskPainter',
  component: MaskPainter,
  args: {
    src,
    alt: 'The harbor at dawn',
    'aria-label': 'Area to blur',
    onChange,
    onError: fn(),
    onMaskError: fn(),
  },
} satisfies Meta<typeof MaskPainter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The painting area, once the picture can be painted on. */
const readyArea = async (scope: HTMLElement) => {
  const area = within(scope).getByRole('application', { name: 'Area to blur' });
  await waitFor(() => expect(area).toHaveAttribute('aria-busy', 'false'));
  return area;
};

/** A place in the picture, as shares of its width and height, on the page. */
const placeIn = (area: HTMLElement, [x, y]: readonly [number, number]) => {
  const box = within(area).getByRole('img').getBoundingClientRect();
  return {
    clientX: box.left + x * box.width,
    clientY: box.top + y * box.height,
  };
};

/** Draws a stroke with the mouse, whose pointer a browser always numbers 1. */
const draw = async (
  area: HTMLElement,
  ...places: readonly (readonly [number, number])[]
) => {
  const at = places.map((place) => ({
    ...placeIn(area, place),
    pointerId: 1,
    button: 0,
    buttons: 1,
  }));
  const [first, ...rest] = at;
  await fireEvent.pointerDown(area, first);
  for (const place of rest) {
    await fireEvent.pointerMove(area, place);
  }
  await fireEvent.pointerUp(area, at.at(-1));
};

/** A mask's image: its size, its pixel at a place, and every distinct color in it. */
const readBlob = async (blob: Blob) => {
  const image = await createImageBitmap(blob);
  const canvas = new OffscreenCanvas(image.width, image.height);
  const context = canvas.getContext('2d');
  context?.drawImage(image, 0, 0);
  const data =
    context?.getImageData(0, 0, image.width, image.height).data ??
    new Uint8ClampedArray();
  const colorAt = (index: number) =>
    data.slice(index * 4, index * 4 + 4).join(',');
  const colors = new Set<string>();
  for (let index = 0; index < data.length / 4; index += 1) {
    colors.add(colorAt(index));
  }
  return {
    type: blob.type,
    width: image.width,
    height: image.height,
    colors: [...colors].sort(),
    at: ([x, y]: readonly [number, number]) =>
      colorAt(
        Math.floor(y * image.height) * image.width +
          Math.floor(x * image.width),
      ),
  };
};

const lastMask = async () => {
  const mask = onChange.mock.lastCall?.[0];
  if (mask === undefined) {
    throw new Error('The painter gave no mask');
  }
  return { mask, image: await readBlob(await mask.toBlob()) };
};

/**
 * A stroke paints every pixel under the brush fully, and the mask has the picture's own width and
 * height, whatever size it is shown at: white where painted, black elsewhere.
 */
export const Basic: Story = {
  play: async ({ canvas, canvasElement, args }) => {
    const area = await readyArea(canvasElement);
    await expect(args.onChange).toHaveBeenCalledOnce();
    await draw(area, [0.25, 0.5], [0.5, 0.5], [0.75, 0.5]);
    const { mask, image } = await lastMask();
    await expect(mask.isEmpty).toBe(false);
    await expect(image).toMatchObject({
      type: 'image/png',
      ...SIZE,
      colors: ['0,0,0,255', '255,255,255,255'],
    });
    await expect(image.at([0.4, 0.5])).toBe('255,255,255,255');
    await expect(image.at([0.4, 0.3])).toBe('0,0,0,255');
    await expect(
      canvas.getByText(/^\d+(\.\d+)?% of the picture is painted$/),
    ).toBeInTheDocument();
  },
};

/** The eraser, Undo, which takes back a clear too, and why each control cannot be pressed. */
export const EraseAndUndo: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const area = await readyArea(canvasElement);
    const undo = canvas.getByRole('button', { name: 'Undo' });
    const clear = canvas.getByRole('button', { name: 'Clear' });
    await expect(undo).toHaveAttribute('aria-disabled', 'true');
    await expect(clear).toHaveAttribute('aria-disabled', 'true');

    await draw(area, [0.2, 0.5], [0.8, 0.5]);
    await userEvent.click(canvas.getByRole('radio', { name: 'Erase' }));
    await draw(area, [0.5, 0.5]);
    const { image } = await lastMask();
    await expect(image.at([0.5, 0.5])).toBe('0,0,0,255');
    await expect(image.at([0.3, 0.5])).toBe('255,255,255,255');

    await userEvent.click(clear);
    await expect((await lastMask()).mask.isEmpty).toBe(true);
    await expect(clear).toHaveAttribute('aria-disabled', 'true');

    await userEvent.click(undo);
    await userEvent.keyboard('{Control>}z{/Control}');
    const again = (await lastMask()).image;
    await expect(again.at([0.5, 0.5])).toBe('255,255,255,255');
    await userEvent.click(undo);
    await expect((await lastMask()).mask.isEmpty).toBe(true);
    await expect(undo).toHaveAttribute('aria-disabled', 'true');
  },
};

/** Arrow keys move the brush, Space applies it, and Shift with the arrows draws one stroke. */
export const Keyboard: Story = {
  play: async ({ canvasElement, args, userEvent }) => {
    const area = await readyArea(canvasElement);
    area.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(args.onChange).toHaveBeenCalledOnce();
    await userEvent.keyboard(' ');
    const dot = (await lastMask()).image;
    await expect(dot.at([0.48, 0.5])).toBe('255,255,255,255');
    await expect(dot.at([0.7, 0.5])).toBe('0,0,0,255');
    await userEvent.keyboard('{Shift>}{ArrowRight>20/}{/Shift}');
    const line = (await lastMask()).image;
    await expect(line.at([0.7, 0.5])).toBe('255,255,255,255');
    await expect(args.onChange).toHaveBeenCalledTimes(3);
    await userEvent.keyboard('{Control>}z{/Control}');
    const undone = (await lastMask()).image;
    await expect(undone.at([0.48, 0.5])).toBe('255,255,255,255');
    await expect(undone.at([0.7, 0.5])).toBe('0,0,0,255');
  },
};

/** A second finger draws nothing, and a stroke the browser takes back leaves nothing. */
export const OnePointer: Story = {
  play: async ({ canvasElement, args }) => {
    const area = await readyArea(canvasElement);
    const start = placeIn(area, [0.2, 0.5]);
    await fireEvent.pointerDown(area, { ...start, pointerId: 1, button: 0 });
    await fireEvent.pointerDown(area, {
      ...placeIn(area, [0.8, 0.5]),
      pointerId: 2,
      button: 0,
    });
    await fireEvent.pointerUp(area, { pointerId: 2 });
    await expect(args.onChange).toHaveBeenCalledOnce();
    await fireEvent.pointerCancel(area, { pointerId: 1 });
    await expect(args.onChange).toHaveBeenCalledOnce();
    await draw(area, [0.5, 0.2]);
    const { image } = await lastMask();
    await expect(image.at([0.2, 0.5])).toBe('0,0,0,255');
    await expect(image.at([0.8, 0.5])).toBe('0,0,0,255');
    await expect(image.at([0.5, 0.2])).toBe('255,255,255,255');
  },
};

/** The brush keeps its place while the focus is elsewhere, and a lost release ends its stroke. */
export const KeepsItsPlace: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const area = await readyArea(canvasElement);
    await userEvent.tab();
    area.focus();
    await userEvent.keyboard('{ArrowLeft>20/}');
    await userEvent.tab({ shift: true });
    area.focus();
    await userEvent.keyboard(' ');
    const dot = (await lastMask()).image;
    await expect(dot.at([0.5, 0.5])).toBe('0,0,0,255');
    await expect(dot.at([0.17, 0.5])).toBe('255,255,255,255');

    const start = placeIn(area, [0.5, 0.2]);
    await fireEvent.pointerDown(area, { ...start, pointerId: 1, button: 0 });
    await fireEvent.pointerMove(area, {
      ...placeIn(area, [0.8, 0.8]),
      pointerId: 1,
      buttons: 0,
    });
    const { image } = await lastMask();
    await expect(image.at([0.5, 0.2])).toBe('255,255,255,255');
    await expect(image.at([0.8, 0.8])).toBe('0,0,0,255');
  },
};

/** A picture that cannot be loaded says so in its place. */
export const PictureError: Story = {
  args: { src: 'data:image/png;base64,none' },
  play: async ({ canvas, args }) => {
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      'The picture could not be loaded',
    );
    await expect(args.onError).toHaveBeenCalledOnce();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** An earlier mask that cannot be loaded says so, and the mask starts empty. */
export const MaskError: Story = {
  args: { defaultMask: new Blob(['none'], { type: 'image/png' }) },
  play: async ({ canvas, canvasElement, args }) => {
    await readyArea(canvasElement);
    await expect(canvas.getByRole('alert')).toHaveTextContent(
      'The earlier mask could not be loaded',
    );
    await expect(args.onMaskError).toHaveBeenCalledOnce();
    await expect((await lastMask()).mask.isEmpty).toBe(true);
  },
};

/** An app that keeps the mask and opens the dialog with it again. */
const EditedMask = ({ onDone }: { onDone: (mask: Blob) => void }) => {
  const [mask, setMask] = useState<Blob>();
  return (
    <DialogTrigger>
      <Button>{mask ? 'Edit mask' : 'Draw mask'}</Button>
      <MaskPainterDialog
        title='Area to blur'
        closeLabel='Close'
        cancelLabel='Cancel'
        doneLabel='Done'
        src={src}
        alt='The harbor at dawn'
        defaultMask={mask}
        maskFormat='transparent'
        onDone={(next) => {
          setMask(next);
          onDone(next);
        }}
      />
    </DialogTrigger>
  );
};

const onDone = fn<(mask: Blob) => void>();

/**
 * In the dialog, Done waits for something painted, and Escape does not close it. The mask it gives
 * is transparent where painted, and opens again as it was.
 */
export const InADialog: Story = {
  render: () => <EditedMask onDone={onDone} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    onDone.mockClear();
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Draw mask' }));
    const dialogBox = await page.findByRole('dialog', { name: 'Area to blur' });
    const dialog = within(dialogBox);
    const area = await readyArea(dialogBox);
    const done = dialog.getByRole('button', { name: 'Done' });
    await expect(done).toHaveAttribute('aria-disabled', 'true');
    await draw(area, [0.25, 0.5], [0.75, 0.5]);
    await userEvent.keyboard('{Escape}');
    await userEvent.click(done);
    await waitFor(() => expect(onDone).toHaveBeenCalledOnce());
    const first = await readBlob(onDone.mock.calls[0]?.[0] ?? new Blob());
    await expect(first).toMatchObject({
      ...SIZE,
      colors: ['0,0,0,0', '0,0,0,255'],
    });
    await expect(first.at([0.5, 0.5])).toBe('0,0,0,0');

    const edit = await canvas.findByRole('button', { name: 'Edit mask' });
    await userEvent.click(edit);
    const againBox = await page.findByRole('dialog', { name: 'Area to blur' });
    const again = within(againBox);
    await readyArea(againBox);
    await userEvent.click(again.getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(2));
    const [[one] = [], [two] = []] = onDone.mock.calls;
    await expect(await two?.arrayBuffer()).toEqual(await one?.arrayBuffer());
    await announcerCleared(document);
  },
};
