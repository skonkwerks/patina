import type { Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import { IconGripVertical, IconPhoto } from '@tabler/icons-react';
import { useState } from 'react';
import {
  I18nProvider,
  type Selection,
  useDragAndDrop,
  useListData,
} from 'react-aria-components';
import { expect, waitFor, within } from 'storybook/test';

import { IconMark } from '../../iconmark/index.js';
import { InlineMetadata } from '../../inlinemetadata/index.js';
import {
  dragData,
  type Place,
  sendDragEvent,
} from '../../internal/dragdrop.testing.js';
import { nextFrame } from '../../internal/frame.testing.js';
import { IconButton } from '../iconbutton/index.js';
import { MediaStrip, MediaStripItem, type MediaStripProps } from './index.js';

type Picture = {
  id: string;
  title: string;
  size: string;
  colors: [string, string];
};

/**
 * Picture stand-ins: real images (an inline SVG gradient each), so a drag on a picture behaves as
 * it does on an application's photos, and the stories need no image files. Their colors are
 * content, not theme colors.
 */
const pictures: Picture[] = [
  {
    id: 'dawn',
    title: 'Dawn over the ridge',
    size: '1024 × 1024',
    colors: ['#fcd34d', '#f43f5e'],
  },
  {
    id: 'harbor',
    title: 'Harbor at noon',
    size: '1536 × 1024',
    colors: ['#7dd3fc', '#2563eb'],
  },
  {
    id: 'forest',
    title: 'Forest path',
    size: '1024 × 1536',
    colors: ['#6ee7b7', '#15803d'],
  },
  {
    id: 'dunes',
    title: 'Dunes',
    size: '1024 × 1024',
    colors: ['#fef08a', '#f97316'],
  },
  {
    id: 'night',
    title: 'City at night',
    size: '2048 × 1024',
    colors: ['#818cf8', '#0f172a'],
  },
  {
    id: 'meadow',
    title: 'Meadow',
    size: '1024 × 1024',
    colors: ['#d9f99d', '#10b981'],
  },
];

/**
 * A picture as an image, as an application's photos are, so a drag that starts on it is tested
 * (`Media` sets `draggable={false}`, as a reorderable strip's pictures must).
 */
const pictureSource = (
  [from, to]: [string, string],
  [width, height]: [number, number] = [8, 8],
) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(width)} ${String(height)}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="${String(width)}" height="${String(height)}" fill="url(#g)"/></svg>`,
  )}`;

/** The tile's title names it, so the picture itself is decorative. */
const Media = ({ colors }: { colors: [string, string] }) => (
  <img
    alt=''
    src={pictureSource(colors)}
    draggable={false}
    className='size-full object-cover'
  />
);

const tiles = (isCompact = false) =>
  pictures.map((picture) => (
    <MediaStripItem
      key={picture.id}
      id={picture.id}
      title={picture.title}
      media={<Media colors={picture.colors} />}
      isCompact={isCompact}
      endContent={
        <IconMark aria-label='Photo'>
          <IconPhoto aria-hidden />
        </IconMark>
      }
      description={
        <InlineMetadata items={[{ id: 'size', value: picture.size }]} />
      }
    />
  ));

/** A picture's width and height, from its size ("1536 × 1024"). */
const shapeOf = (size: string): [number, number] => {
  const [width = 1, height = 1] = size.split(' × ').map(Number);
  return [width, height];
};

/** Each picture whole, in its own shape, so a wide or tall one leaves part of its frame showing. */
const wholeTiles = () =>
  pictures.map((picture) => (
    <MediaStripItem
      key={picture.id}
      id={picture.id}
      title={picture.title}
      media={
        <img
          alt=''
          src={pictureSource(picture.colors, shapeOf(picture.size))}
          draggable={false}
          className='size-full object-contain'
        />
      }
    />
  ));

/** The frame that holds a tile's picture. */
const frameOf = (canvasElement: HTMLElement, title: string) => {
  const frame = within(canvasElement)
    .getByRole('row', { name: title })
    .querySelector('img')?.parentElement;
  if (!(frame instanceof HTMLElement)) {
    throw new Error(`No picture frame in the tile "${title}".`);
  }
  return frame;
};

/** The computed color of a theme token, as the browser draws it. */
const tokenColor = (canvasElement: HTMLElement, token: string) => {
  const probe = canvasElement.ownerDocument.createElement('span');
  probe.style.color = `var(--color-${token})`;
  canvasElement.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
};

const empty = {
  title: 'No pictures yet',
  description: 'Pictures you add appear here.',
};

const meta = {
  title: 'Aria/MediaStrip',
  component: MediaStrip,
  args: { 'aria-label': 'Pictures', emptyState: empty, children: tiles() },
} satisfies Meta<typeof MediaStrip>;

export default meta;
type Story = StoryObj<MediaStripProps<object>>;

/**
 * The play context. The props' union (the grid list's) keeps Storybook from inferring it for a
 * story, so each play function names it.
 */
type Context = StoryContext;

/**
 * Vertical, the default: wrapping square tiles that share the row, each with a caption, an end
 * mark, and a description.
 */
export const Wrap: Story = {};

/**
 * Pictures shown whole: where a wide or tall picture leaves its square frame showing, the frame is
 * the plain canvas, unless the strip asks for the checkerboard.
 */
export const PicturesShownWhole: Story = {
  args: { children: wholeTiles() },
  play: async ({ canvasElement }: Context) => {
    const frame = getComputedStyle(frameOf(canvasElement, 'Harbor at noon'));
    await expect(frame.backgroundImage).toBe('none');
    await expect(frame.backgroundColor).toBe(
      tokenColor(canvasElement, 'canvas'),
    );
  },
};

/**
 * The checkerboard behind pictures shown whole (`hasCheckerboard`): squares of the canvas's border
 * color on the canvas, so the space a picture leaves reads as the frame's backdrop in every mode.
 */
export const Checkerboard: Story = {
  args: { children: wholeTiles(), hasCheckerboard: true },
  play: async ({ canvasElement }: Context) => {
    for (const { title } of pictures) {
      const frame = getComputedStyle(frameOf(canvasElement, title));
      await expect(frame.backgroundColor).toBe(
        tokenColor(canvasElement, 'canvas'),
      );
      await expect(
        frame.backgroundImage.match(/linear-gradient\(45deg/g),
      ).toHaveLength(2);
      await expect(frame.backgroundImage).toContain(
        tokenColor(canvasElement, 'canvas-border'),
      );
      await expect(frame.backgroundSize).toBe('24px 24px');
      await expect(frame.backgroundPosition).toBe('0px 0px, 12px 12px');
    }
  },
};

/**
 * Horizontal: one row that scrolls sideways, and the arrow and page keys move along it. The
 * scrollbar stays visible, so the tiles past the edge are noticed.
 */
export const Row: Story = {
  args: { orientation: 'horizontal' },
  render: (args: MediaStripProps<object>) => (
    <div className='max-w-lg'>
      <MediaStrip {...args} />
    </div>
  ),
};

/** A chosen tile width, as from a size control. */
export const TileWidth: Story = { args: { tileWidth: 96 } };

/**
 * Compact tiles: the picture alone, with the caption over its bottom edge while a tile is hovered
 * or holds the focus, and always on a touch screen. The title is always the tile's name, and the
 * description stays the tile's description to assistive technology.
 */
export const Compact: Story = {
  args: { tileWidth: 96, children: tiles(true) },
};

const SelectableStrip = () => {
  const [selected, setSelected] = useState<Selection>(
    () => new Set(['harbor']),
  );
  return (
    <MediaStrip
      aria-label='Pictures'
      emptyState={empty}
      selectionMode='multiple'
      selectedKeys={selected}
      onSelectionChange={setSelected}
    >
      {tiles()}
    </MediaStrip>
  );
};

/** Multiple selection: React Aria's grid keyboard and pointer selection, with the shared tile states. */
export const Selectable: Story = { render: () => <SelectableStrip /> };

/** Loaded and empty: the empty state spans the whole frame. */
export const Empty: Story = { args: { children: [] } };

/** The first load in flight. */
export const Pending: Story = {
  args: { children: [], isPending: true, pendingText: 'Loading pictures' },
};

/** An ordered strip: each tile's position before its title, in the caption line. */
export const Numbered: Story = {
  args: {
    children: pictures.map((picture, index) => (
      <MediaStripItem
        key={picture.id}
        id={picture.id}
        title={picture.title}
        media={<Media colors={picture.colors} />}
        startContent={<span className='tabular-nums'>{index + 1}</span>}
      />
    )),
  },
};

const ReorderableStrip = ({
  orientation,
}: {
  orientation?: 'vertical' | 'horizontal';
}) => {
  const list = useListData({ initialItems: pictures });
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder: (event) => {
      if (event.target.dropPosition === 'before') {
        list.moveBefore(event.target.key, event.keys);
      } else if (event.target.dropPosition === 'after') {
        list.moveAfter(event.target.key, event.keys);
      }
    },
  });
  return (
    <MediaStrip
      aria-label='Pictures in order'
      emptyState={empty}
      orientation={orientation}
      items={list.items}
      dragAndDropHooks={dragAndDropHooks}
    >
      {(picture) => (
        <MediaStripItem
          id={picture.id}
          title={picture.title}
          media={<Media colors={picture.colors} />}
          startContent={
            <span className='tabular-nums'>
              {list.items.indexOf(picture) + 1}
            </span>
          }
          dragHandle={
            <IconButton
              slot='drag'
              size='sm'
              aria-label={`Move ${picture.title}`}
            >
              <IconGripVertical aria-hidden />
            </IconButton>
          }
        />
      )}
    </MediaStrip>
  );
};

/**
 * Reordered by dragging: React Aria's `useDragAndDrop`, with each tile's drag handle (also the
 * keyboard path: focus the handle and press Enter) and its position updating as the order changes.
 */
export const Reorderable: Story = { render: () => <ReorderableStrip /> };

/**
 * Drags a tile onto a place in its strip, with the events the browser sends: the drag's start on
 * the tile, then over and dropped on what is at the place, then the drag's end on the tile.
 */
const dragOnto = async (tile: Element, place: Place) => {
  const dataTransfer = dragData();
  sendDragEvent(tile, 'dragstart', dataTransfer, place);
  await nextFrame();
  const over = document.elementFromPoint(place.clientX, place.clientY);
  if (!over) {
    throw new Error('Nothing is at the drop place.');
  }
  sendDragEvent(over, 'dragenter', dataTransfer, place);
  sendDragEvent(over, 'dragover', dataTransfer, place);
  await nextFrame();
  sendDragEvent(over, 'drop', dataTransfer, place);
  sendDragEvent(tile, 'dragend', dataTransfer, place);
  await nextFrame();
};

/** A place in a tile, as fractions of its width and height from its top left. */
const placeIn = (tile: Element, across: number, down: number): Place => {
  const box = tile.getBoundingClientRect();
  return {
    clientX: box.left + box.width * across,
    clientY: box.top + box.height * down,
  };
};

/** A place in the strip's edge just under a tile, as a fraction of the tile's width. */
const placeUnder = (tile: Element, across: number): Place => {
  const box = tile.getBoundingClientRect();
  return { clientX: box.left + box.width * across, clientY: box.bottom + 6 };
};

/**
 * Drops a tile onto the far half of another near its top, onto the near half of a second near its
 * bottom, and onto the strip's edge under the near half of a third: after the first, before the
 * others. Far is right, or left right to left.
 */
const dropAlongTheRow = async (
  { canvasElement }: Context,
  isRightToLeft: boolean,
) => {
  const canvas = within(canvasElement);
  const tileOf = (title: string) => canvas.getByRole('row', { name: title });
  const order = () =>
    canvas.getAllByRole('row').map((row) => row.getAttribute('aria-label'));
  const far = isRightToLeft ? 0.2 : 0.8;
  const near = 1 - far;

  // Onto the far half of the third tile, near its top: after it.
  await dragOnto(
    tileOf('Dawn over the ridge'),
    placeIn(tileOf('Forest path'), far, 0.25),
  );
  await waitFor(() =>
    expect(order().slice(0, 3)).toEqual([
      'Harbor at noon',
      'Forest path',
      'Dawn over the ridge',
    ]),
  );

  // Onto the near half of the first tile, near its bottom: before it.
  await dragOnto(
    tileOf('Dawn over the ridge'),
    placeIn(tileOf('Harbor at noon'), near, 0.75),
  );
  await waitFor(() =>
    expect(order().slice(0, 3)).toEqual([
      'Dawn over the ridge',
      'Harbor at noon',
      'Forest path',
    ]),
  );

  // Onto the strip's edge under the third tile, on its near half: before it, as on the tile.
  await dragOnto(
    tileOf('Dawn over the ridge'),
    placeUnder(tileOf('Forest path'), near),
  );
  await waitFor(() =>
    expect(order().slice(0, 3)).toEqual([
      'Harbor at noon',
      'Dawn over the ridge',
      'Forest path',
    ]),
  );
};

/**
 * Reordered in one row: a tile dropped on another lands after it on its far half and before it on
 * its near half, whatever the height the pointer is at, as along any row (mirrored right to left).
 * React Aria's own rule for a sideways grid reads columns of tiles, top to bottom; a strip's row
 * is one tile high, so the strip keeps the rule along the row.
 */
export const ReorderableRow: Story = {
  render: () => (
    <div className='max-w-lg'>
      <ReorderableStrip orientation='horizontal' />
    </div>
  ),
  play: (context: Context) => dropAlongTheRow(context, false),
};

/** The same row right to left: a tile's far half is its left half. */
export const ReorderableRowRightToLeft: Story = {
  render: () => (
    <I18nProvider locale='ar-EG'>
      <div dir='rtl' className='max-w-lg'>
        <ReorderableStrip orientation='horizontal' />
      </div>
    </I18nProvider>
  ),
  play: (context: Context) => dropAlongTheRow(context, true),
};
