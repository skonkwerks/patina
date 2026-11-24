import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconGripVertical } from '@tabler/icons-react';
import { useRef } from 'react';
import { useDragAndDrop, useListData } from 'react-aria-components';
import { expect, waitFor, within } from 'storybook/test';

import { IconButton } from '../aria/iconbutton/index.js';
import { MediaStrip, MediaStripItem } from '../aria/mediastrip/index.js';
import { PanScroll } from './index.js';

/**
 * Picture stand-ins: real images (an inline SVG gradient each), so a drag that starts on a picture
 * pans as it would on an application's photos. Their colors are content, not theme colors.
 */
const gradients: [string, string][] = [
  ['#fcd34d', '#f43f5e'],
  ['#7dd3fc', '#2563eb'],
  ['#6ee7b7', '#15803d'],
  ['#fef08a', '#f97316'],
  ['#818cf8', '#0f172a'],
  ['#d9f99d', '#10b981'],
  ['#f0abfc', '#7e22ce'],
  ['#a5f3fc', '#0d9488'],
];

const pictureSource = ([from, to]: [string, string]) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="8" height="8" fill="url(#g)"/></svg>`,
  )}`;

const PannedRow = ({ dir }: { dir?: 'ltr' | 'rtl' }) => {
  const strip = useRef<HTMLDivElement>(null);
  return (
    <div dir={dir}>
      <PanScroll target={strip} className='max-w-lg'>
        <MediaStrip
          ref={strip}
          aria-label='Pictures'
          orientation='horizontal'
          selectionMode='single'
          emptyState={{ title: 'No pictures yet' }}
        >
          {gradients.map((colors, index) => (
            <MediaStripItem
              key={colors.join()}
              id={colors.join()}
              title={`Picture ${index + 1}`}
              media={
                <img
                  alt=''
                  src={pictureSource(colors)}
                  className='size-full object-cover'
                />
              }
            />
          ))}
        </MediaStrip>
      </PanScroll>
    </div>
  );
};

type Tile = { id: string; title: string; colors: [string, string] };

const tiles: Tile[] = gradients.map((colors, index) => ({
  id: `picture-${String(index + 1)}`,
  title: `Picture ${String(index + 1)}`,
  colors,
}));

/**
 * A row whose tiles are put in order by dragging, each by its handle, under the pan. A tile can be
 * selected, and the last one is disabled, so it cannot be picked up.
 */
const ReorderableRow = () => {
  const strip = useRef<HTMLDivElement>(null);
  const list = useListData({ initialItems: tiles });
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
    <PanScroll target={strip} className='max-w-lg'>
      <MediaStrip
        ref={strip}
        aria-label='Pictures in order'
        orientation='horizontal'
        emptyState={{ title: 'No pictures yet' }}
        items={list.items}
        dragAndDropHooks={dragAndDropHooks}
        selectionMode='multiple'
        disabledKeys={['picture-8']}
      >
        {(tile) => (
          <MediaStripItem
            id={tile.id}
            title={tile.title}
            media={
              <img
                alt=''
                src={pictureSource(tile.colors)}
                draggable={false}
                className='size-full object-cover'
              />
            }
            dragHandle={
              <IconButton
                slot='drag'
                size='sm'
                aria-label={`Move ${tile.title}`}
              >
                <IconGripVertical aria-hidden />
              </IconButton>
            }
          />
        )}
      </MediaStrip>
    </PanScroll>
  );
};

/** Long enough for a glide and its rebound to end: a glide lasts up to 1.6s. */
const GLIDE_WAIT_MS = 5000;

/** The pan follows the pointer a frame later, as the browser draws. */
const nextFrame = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      resolve();
    });
  });

type Place = { clientX: number; clientY: number };

/** The middle of an element, as a pointer's place. */
const middleOf = (element: Element): Place => {
  const box = element.getBoundingClientRect();
  return {
    clientX: box.left + box.width / 2,
    clientY: box.top + box.height / 2,
  };
};

/** The element a press at a place lands on, as the browser finds it. */
const elementAt = ({ clientX, clientY }: Place) => {
  const element = document.elementFromPoint(clientX, clientY);
  if (!element) {
    throw new Error('Nothing is at that place.');
  }
  return element;
};

/**
 * A pointer event as the browser fills it in, page position and buttons included, which the pan
 * reads (testing-library's pointer leaves them out). A mouse's left button or one finger.
 */
const sendPointer = (
  target: Element,
  type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel',
  pointerType: 'mouse' | 'touch',
  place: Place,
) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      ...place,
      bubbles: true,
      cancelable: true,
      composed: true,
      pointerId: pointerType === 'mouse' ? 1 : 2,
      pointerType,
      isPrimary: true,
      button: type === 'pointerdown' || type === 'pointerup' ? 0 : -1,
      buttons: type === 'pointerdown' || type === 'pointermove' ? 1 : 0,
      pressure: type === 'pointerdown' || type === 'pointermove' ? 0.5 : 0,
      width: pointerType === 'touch' ? 20 : 1,
      height: pointerType === 'touch' ? 20 : 1,
    }),
  );

/** The innermost element that holds both, where the browser sends a press's click. */
const sharedAncestor = (first: Element, second: Element) => {
  let ancestor: Element | null = first;
  while (ancestor && !ancestor.contains(second)) {
    ancestor = ancestor.parentElement;
  }
  return ancestor ?? document.body;
};

/** Frames enough for a pan that had started to glide on visibly. */
const GLIDE_FRAMES = 10;

/**
 * A press as the browser sends it. The pointer goes down, then moves left by each of `steps` in
 * turn (a negative step moves right), a frame apart, as the pan follows the pointer. After the
 * first move the browser may start a drag (`drag`, which says whether the drag went ahead): when
 * it does, the browser takes the pointer, with a `pointercancel` and no more moves and no click.
 * Otherwise the release is a `pointerup` on what is under the pointer then, and a `click` on what
 * the press and the release share. Returns the row's scroll position when pressed and before the
 * release (a few frames after a drag's start, where a pan would have glided on), and whether the
 * press became a drag.
 */
const press = async (
  row: HTMLElement,
  place: Place,
  pointerType: 'mouse' | 'touch',
  steps: number[],
  drag?: () => boolean,
) => {
  const down = elementAt(place);
  sendPointer(down, 'pointerdown', pointerType, place);
  const from = row.scrollLeft;
  let last = place;
  for (const [index, step] of steps.entries()) {
    last = { ...place, clientX: place.clientX - step };
    sendPointer(down, 'pointermove', pointerType, last);
    await nextFrame();
    if (index === 0 && drag?.()) {
      sendPointer(down, 'pointercancel', pointerType, last);
      for (let frame = 0; frame < GLIDE_FRAMES; frame += 1) {
        await nextFrame();
      }
      return { from, to: row.scrollLeft, isDrag: true };
    }
  }
  const to = row.scrollLeft;
  const up = elementAt(last);
  sendPointer(up, 'pointerup', pointerType, last);
  sharedAncestor(down, up).dispatchEvent(
    new MouseEvent('click', {
      ...last,
      bubbles: true,
      cancelable: true,
      composed: true,
      button: 0,
      detail: 1,
    }),
  );
  await nextFrame();
  return { from, to, isDrag: false };
};

/**
 * The drag the browser starts from a press that moves: `dragstart` on the tile's row, the element
 * a reorderable strip makes draggable. Whether it went ahead is whether it was not cancelled.
 */
const startDrag = (row: Element) =>
  row.dispatchEvent(
    new DragEvent('dragstart', {
      bubbles: true,
      cancelable: true,
      dataTransfer: new DataTransfer(),
    }),
  );

/** The end of that drag, dropped nowhere. */
const endDrag = (row: Element) =>
  row.dispatchEvent(
    new DragEvent('dragend', {
      bubbles: true,
      dataTransfer: new DataTransfer(),
    }),
  );

const meta = {
  title: 'Core/PanScroll',
  component: PanScroll,
  render: () => <PannedRow />,
} satisfies Meta<typeof PanScroll>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Drag the row with the mouse, from a picture or between them, and let go while moving: it glides
 * on and slows to a stop, and springs back past an end. A click still selects a tile, and a drag
 * leaves the selection as it was. The keyboard, the wheel, touch, and a trackpad scroll as they
 * always do. With reduced motion, a release stops where it is.
 */
export const WithMediaStripRow: Story = {
  args: { target: { current: null }, children: null },
};

/**
 * The same row in a right-to-left layout: the start is at the right, and a glide springs back
 * past either end as it does left to right.
 */
export const RightToLeft: Story = {
  args: { target: { current: null }, children: null },
  render: () => <PannedRow dir='rtl' />,
};

/**
 * A row whose tiles are put in order by dragging (`useDragAndDrop`), under the pan: the mouse picks
 * a tile up by its handle, and a mouse drag anywhere else pans the row and picks nothing up, the
 * handle of a disabled tile included. A touch's long press picks a tile up anywhere on it, and a
 * swipe scrolls the row natively. A pan never selects; a click does. While a tile is carried near
 * an end, the row scrolls by itself, as the browser does in a drag.
 */
export const WithReorderableRow: Story = {
  args: { target: { current: null }, children: null },
  render: () => <ReorderableRow />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = canvas.getByRole('grid', { name: 'Pictures in order' });
    const rowOf = (title: string) => canvas.getByRole('row', { name: title });
    const pictureOf = (title: string) => {
      const picture = rowOf(title).querySelector('img');
      if (!picture) {
        throw new Error(`No picture in the tile "${title}".`);
      }
      return picture;
    };
    const rows = () => within(grid).getAllByRole('row');
    const order = () => rows().map((row) => row.getAttribute('aria-label'));
    const selected = () =>
      rows()
        .filter((row) => row.getAttribute('aria-selected') === 'true')
        .map((row) => row.getAttribute('aria-label'));
    const before = order();

    // The mouse on a tile's handle: the tile is picked up, and the row does not pan. React Aria
    // turns the pointer off on the handle's button, so the press lands on what holds it.
    const handle = canvas.getByRole('button', { name: 'Move Picture 2' });
    const onHandle = await press(grid, middleOf(handle), 'mouse', [20], () =>
      startDrag(rowOf('Picture 2')),
    );
    await expect(onHandle.isDrag).toBe(true);
    await expect(rowOf('Picture 2')).toHaveAttribute('data-dragging');
    await expect(onHandle.to).toBe(onHandle.from);
    endDrag(rowOf('Picture 2'));
    await waitFor(() =>
      expect(rowOf('Picture 2')).not.toHaveAttribute('data-dragging'),
    );

    // A finger anywhere on a tile: a long press picks it up, as it does without the pan, and the
    // row does not pan (a swipe scrolls it natively).
    const touched = await press(
      grid,
      middleOf(pictureOf('Picture 1')),
      'touch',
      [20],
      () => startDrag(rowOf('Picture 1')),
    );
    await expect(touched.isDrag).toBe(true);
    await expect(rowOf('Picture 1')).toHaveAttribute('data-dragging');
    await expect(touched.to).toBe(touched.from);
    endDrag(rowOf('Picture 1'));
    await waitFor(() =>
      expect(rowOf('Picture 1')).not.toHaveAttribute('data-dragging'),
    );

    // The mouse on a picture: the row pans, and the tile is not picked up. Nothing is selected,
    // for two reasons, either enough: React Aria ends a tile's press at the drag start the browser
    // fires, cancelled or not, and the release's click lands on the row, whose tiles ignore the
    // pointer while it moves.
    const onPicture = await press(
      grid,
      middleOf(pictureOf('Picture 3')),
      'mouse',
      [20, 200],
      () => startDrag(rowOf('Picture 3')),
    );
    await expect(onPicture.isDrag).toBe(false);
    await expect(onPicture.to).toBeGreaterThan(onPicture.from);
    await expect(rowOf('Picture 3')).not.toHaveAttribute('data-dragging');
    await expect(selected()).toEqual([]);

    // The handle of a disabled tile, at the row's end: it starts no drag, so it pans like the rest.
    await waitFor(() => expect(grid).not.toHaveAttribute('data-panning'), {
      timeout: GLIDE_WAIT_MS,
    });
    grid.scrollLeft = grid.scrollWidth - grid.clientWidth;
    const disabledHandle = await press(
      grid,
      middleOf(canvas.getByRole('button', { name: 'Move Picture 8' })),
      'mouse',
      [-20, -200],
      () => startDrag(rowOf('Picture 8')),
    );
    await expect(disabledHandle.isDrag).toBe(false);
    await expect(disabledHandle.to).toBeLessThan(disabledHandle.from);
    await expect(rowOf('Picture 8')).not.toHaveAttribute('data-dragging');

    // Nothing was dropped or selected; a click on a picture in view selects its tile.
    await expect(order()).toEqual(before);
    await expect(selected()).toEqual([]);
    await waitFor(() => expect(grid).not.toHaveAttribute('data-panning'), {
      timeout: GLIDE_WAIT_MS,
    });
    const box = grid.getBoundingClientRect();
    const inView = rows().find((row) => {
      const picture = row.querySelector('img');
      const { clientX } = middleOf(picture ?? row);
      return (
        row.getAttribute('aria-disabled') !== 'true' &&
        clientX > box.left &&
        clientX < box.right
      );
    });
    if (!inView) {
      throw new Error('No tile is in view.');
    }
    await press(
      grid,
      middleOf(inView.querySelector('img') ?? inView),
      'mouse',
      [],
    );
    await expect(selected()).toEqual([inView.getAttribute('aria-label')]);
  },
};
