import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconArrowsMove, IconDots, IconFaceId } from '@tabler/icons-react';
import { useState } from 'react';
import { I18nProvider } from 'react-aria-components';
import { expect, waitFor, within } from 'storybook/test';

import { Button } from '../../aria/button/index.js';
import { Dialog, DialogModal, DialogTrigger } from '../../aria/dialog/index.js';
import { IconButton } from '../../aria/iconbutton/index.js';
import { Menu, MenuItem, MenuTrigger } from '../../aria/menu/index.js';
import { TextField } from '../../aria/textfield/index.js';
import { IconToggle } from '../../aria/togglegroup/index.js';
import { Tooltip, TooltipTrigger } from '../../aria/tooltip/index.js';
import { nextFrame, nextFrames } from '../../internal/frame.testing.js';
import { pressTab } from '../../internal/keyboard.testing.js';
import { pause } from '../../internal/time.testing.js';
import {
  AFTER_RELEASE_MS,
  dragBy,
  dragSideways,
} from '../carousel/drag.testing.js';
import { Carousel, useCarouselState } from '../carousel/index.js';
import { carouselText } from '../carousel/pictures.testing.js';
import {
  ZoomablePicture,
  ZoomablePictureGroup,
  type ZoomablePictureView,
} from './index.js';

/** A picture `width` by `height` pixels: a gradient with a grid, so a zoom shows where it is. */
const svg = (width: number, height: number, label: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"`,
      ' viewBox="0 0 1600 1200"><defs>',
      '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">',
      '<stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#2563eb"/>',
      '</linearGradient>',
      '<pattern id="p" width="100" height="100" patternUnits="userSpaceOnUse">',
      '<path d="M100 0H0V100" fill="none" stroke="#ffffff" stroke-opacity="0.4"/>',
      '</pattern></defs>',
      '<rect width="1600" height="1200" fill="url(#g)"/>',
      '<rect width="1600" height="1200" fill="url(#p)"/>',
      '<text x="800" y="600" dominant-baseline="central" text-anchor="middle"',
      ` font-family="sans-serif" font-size="200" fill="#ffffff">${label}</text></svg>`,
    ].join(''),
  )}`;

/**
 * The fitted picture, 600 pixels wide: enough for the room's 480 at the fitted scale, too few once
 * the picture is zoomed past 600 of its 1600.
 */
const FITTED = svg(600, 450, 'Fitted');
const FULL = svg(1600, 1200, 'Full');

/** A picture 1600 by 1200 in a room 480 by 360, which reads its full size when it is asked for. */
const Photo = () => {
  const [fullSizeSrc, setFullSizeSrc] = useState<string>();
  return (
    <div className='flex flex-col items-start gap-3'>
      <div className='bg-surface border-surface-border h-[360px] w-[480px] border-0'>
        <ZoomablePicture
          src={FITTED}
          alt='The harbor at dawn'
          width={1600}
          height={1200}
          fullSizeSrc={fullSizeSrc}
          onFullSizeWanted={() => setFullSizeSrc(FULL)}
        />
      </div>
      <p className='text-canvas-foreground text-sm'>
        {fullSizeSrc === undefined ? 'Fitted only' : 'Full size asked for'}
      </p>
    </div>
  );
};

const meta = {
  title: 'Composites/ZoomablePicture',
  component: ZoomablePicture,
  args: {
    src: FITTED,
    alt: 'The harbor at dawn',
    width: 1600,
    height: 1200,
  },
} satisfies Meta<typeof ZoomablePicture>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A scale as the picture's controls say it, in the stories' locale. */
const asPercent = (scale: number) =>
  new Intl.NumberFormat('en-US', { style: 'percent' }).format(scale);

/** The room a picture scrolls in: its group, named by the picture's alternative text. */
const roomNamed = (canvas: HTMLElement, name: string) =>
  within(canvas).getByRole('group', { name });

/**
 * A wheel turn with Control held, as a trackpad's pinch gives it, at a point of the room.
 */
const zoomWheel = (room: HTMLElement, deltaY: number, x: number, y: number) => {
  const box = room.getBoundingClientRect();
  room.dispatchEvent(
    new WheelEvent('wheel', {
      deltaY,
      ctrlKey: true,
      clientX: box.left + x,
      clientY: box.top + y,
      bubbles: true,
      cancelable: true,
    }),
  );
};

/** A touch pointer event at a point of the room. */
const touch = (
  room: HTMLElement,
  type: 'pointerdown' | 'pointermove' | 'pointerup',
  pointerId: number,
  x: number,
  y: number,
) => {
  const box = room.getBoundingClientRect();
  room.dispatchEvent(
    new PointerEvent(type, {
      pointerId,
      pointerType: 'touch',
      clientX: box.left + x,
      clientY: box.top + y,
      bubbles: true,
      cancelable: true,
      isPrimary: pointerId === 1,
    }),
  );
};

/**
 * Fitted at first, the whole picture in its room, with Zoom out and Fit unable to be pressed and
 * saying why. Zoom in, a step at a time, keeps the room's middle where it was; Actual size shows
 * the picture at its own pixels, and past the fitted picture's pixels it asks the app for the full
 * one, shown over it once it has loaded. Zoomed in, the room is a Tab stop; the arrow keys pan it,
 * `-` and `0` zoom out and fit. The wheel with Control held zooms at the pointer, keeping the point
 * under it; a mouse drag pans; a pinch zooms.
 */
export const Default: Story = {
  render: () => <Photo />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const room = roomNamed(canvasElement, 'The harbor at dawn');
    const button = (name: string) => canvas.getByRole('button', { name });
    const percent = () => within(canvasElement).getByText(/^\d+%$/).textContent;
    await waitFor(() => expect(percent()).toBe('30%'));

    // Fitted: Zoom out and Fit say why they cannot be pressed; the room is no Tab stop.
    await expect(button('Zoom out')).toHaveAttribute('aria-disabled', 'true');
    await expect(button('Fit')).toHaveAttribute('aria-disabled', 'true');
    await expect(room).toHaveAttribute('tabindex', '-1');
    await expect(canvas.getByText('Fitted only')).toBeVisible();

    // Each control's name shows as its tooltip, since its icon alone may not say what it does; one
    // that cannot be pressed shows why instead. Fitted, the controls are the only Tab stops.
    const document = canvasElement.ownerDocument;
    // The control's own tooltip, which React Aria makes its description while it is open; the one
    // before it may still be fading out.
    const tooltipNames = async (name: string) => {
      await expect(button(name)).toHaveFocus();
      await waitFor(() =>
        expect(button(name)).toHaveAccessibleDescription(name),
      );
    };
    pressTab(document);
    pressTab(document);
    await tooltipNames('Zoom in');
    pressTab(document);
    pressTab(document);
    await tooltipNames('Actual size');

    // A step in keeps the middle: the picture's middle (800, 600) stays at the room's (240, 180).
    await userEvent.click(button('Zoom in'));
    await expect(percent()).toBe('45%');
    await nextFrames(view);
    await expect(room.scrollLeft).toBeCloseTo(800 * 0.45 - 240, 0);
    await expect(room.scrollTop).toBeCloseTo(600 * 0.45 - 180, 0);
    await expect(room).toHaveAttribute('tabindex', '0');
    // Zoomed in, Zoom out and Fit can be pressed, and show their names.
    pressTab(document, { isShift: true });
    await tooltipNames('Zoom out');
    pressTab(document);
    pressTab(document);
    await tooltipNames('Fit');
    // Past the fitted picture's 600 pixels (720 at 45%), it asks for the full one, and shows it
    // once it has loaded.
    await expect(canvas.getByText('Full size asked for')).toBeVisible();
    const full = room.querySelector<HTMLImageElement>('img[aria-hidden]');
    await waitFor(() => expect(full?.style.opacity).toBe('1'));

    await userEvent.click(button('Actual size'));
    await expect(percent()).toBe('100%');
    await expect(button('Actual size')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await nextFrames(view);
    await expect(room.scrollLeft).toBeCloseTo(800 - 240, 0);

    // The keyboard, in the room: the arrows pan a tenth of the room; `-` steps out, `0` fits.
    room.focus();
    const left = room.scrollLeft;
    const top = room.scrollTop;
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(room.scrollLeft).toBeCloseTo(left + 48, 0));
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(room.scrollTop).toBeCloseTo(top + 36, 0));
    // One step out from the actual size: two steps in from the fitted 30%.
    await userEvent.keyboard('-');
    await expect(percent()).toBe(asPercent(0.3 * 1.5 * 1.5));
    await userEvent.keyboard('0');
    await expect(percent()).toBe('30%');
    await expect(room).toHaveAttribute('tabindex', '-1');
    await expect(room).toHaveFocus();

    // The wheel with Control held zooms at the pointer: the picture's point under (120, 90),
    // (400, 300) of the picture, stays under it.
    zoomWheel(room, -100, 120, 90);
    const scale = Math.exp(1) * 0.3;
    // A native event's state change is drawn after the event, so the play waits for it.
    await waitFor(() => expect(percent()).toBe(asPercent(scale)));
    await nextFrames(view);
    await expect(room.scrollLeft).toBeCloseTo(400 * scale - 120, 0);
    await expect(room.scrollTop).toBeCloseTo(300 * scale - 90, 0);

    // A mouse drag pans the other way from the pointer, in both directions. The drag moves in
    // eight steps, and the browser keeps whole pixels of scroll, so its distances are eighths.
    const before = { left: room.scrollLeft, top: room.scrollTop };
    await dragBy(room, { x: -48, y: -32 });
    await expect(room.scrollLeft).toBeCloseTo(before.left + 48, 0);
    await expect(room.scrollTop).toBeCloseTo(before.top + 32, 0);

    // Fit, then a pinch: two fingers moving apart zoom in by their distance.
    await userEvent.click(button('Fit'));
    await expect(percent()).toBe('30%');
    touch(room, 'pointerdown', 1, 200, 180);
    touch(room, 'pointerdown', 2, 280, 180);
    touch(room, 'pointermove', 1, 160, 180);
    touch(room, 'pointermove', 2, 320, 180);
    touch(room, 'pointerup', 1, 160, 180);
    touch(room, 'pointerup', 2, 320, 180);
    await waitFor(() => expect(percent()).toBe('60%'));

    // A finger lifted outside the room is forgotten: one finger after it pans no pinch.
    await userEvent.click(button('Fit'));
    touch(room, 'pointerdown', 7, 200, 180);
    canvasElement.ownerDocument.body.dispatchEvent(
      new PointerEvent('pointerup', {
        pointerId: 7,
        pointerType: 'touch',
        bubbles: true,
        cancelable: true,
      }),
    );
    touch(room, 'pointerdown', 8, 240, 180);
    touch(room, 'pointermove', 8, 320, 180);
    touch(room, 'pointerup', 8, 320, 180);
    await nextFrames(view);
    await expect(percent()).toBe('30%');
  },
};

/** A picture whose room is hidden until the button shows it, after the picture has loaded. */
const LateRoom = () => {
  const [isShown, setIsShown] = useState(false);
  const [isAsked, setIsAsked] = useState(false);
  return (
    <div className='flex flex-col items-start gap-3'>
      <Button onPress={() => setIsShown(true)}>Show the room</Button>
      <div className={isShown ? 'h-[360px] w-[480px]' : 'hidden'}>
        <ZoomablePicture
          src={FITTED}
          alt='The harbor at noon'
          width={1600}
          height={1200}
          onFullSizeWanted={() => setIsAsked(true)}
        />
      </div>
      <p className='text-canvas-foreground text-sm'>
        {isAsked ? 'Full size asked for' : 'Fitted only'}
      </p>
    </div>
  );
};

/**
 * A fitted picture that loads before its room is measured (here, a room hidden until then) asks
 * for nothing: it is decided against the measured room, where the fitted picture's 600 pixels
 * are enough for the room's 480.
 */
export const LoadsBeforeItsRoomIsMeasured: Story = {
  render: () => <LateRoom />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const picture = canvasElement.querySelector<HTMLImageElement>(
      'img[alt="The harbor at noon"]',
    );
    await waitFor(() => expect(picture?.complete).toBe(true));
    await nextFrames(view);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show the room' }),
    );
    await waitFor(() =>
      expect(within(canvasElement).getByText(/^\d+%$/)).toHaveTextContent(
        '30%',
      ),
    );
    await nextFrames(view);
    await expect(canvas.getByText('Fitted only')).toBeVisible();
  },
};

/** Pictures in a carousel, each zoomable, and the carousel's position in words. */
const Gallery = () => {
  const items = [
    { id: 'one', title: 'One' },
    { id: 'two', title: 'Two' },
    { id: 'three', title: 'Three' },
  ];
  const state = useCarouselState({ items });
  return (
    <Carousel
      {...carouselText}
      state={state}
      aria-label='Harbor'
      shape={{ width: 4, height: 3 }}
      renderSlide={(item, slide) => (
        <ZoomablePicture
          src={FITTED}
          alt={item.title}
          width={1600}
          height={1200}
          isCurrent={slide.isCurrent}
        />
      )}
      className='h-[28rem] max-w-xl'
    />
  );
};

/**
 * In a carousel, a zoomed picture keeps the arrow keys and the drag: they pan it, and the carousel
 * stays where it is. Fitted again, the arrows turn the carousel; a picture turned away from is
 * fitted when it comes back.
 */
export const InACarousel: Story = {
  render: () => <Gallery />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const carousel = canvas.getByRole('region', { name: 'Harbor' });
    const status = within(carousel).getByRole('status');
    const room = roomNamed(canvasElement, 'One');
    // The controls are drawn once the room is measured.
    const zoomIn = await within(carousel).findByRole('button', {
      name: 'Zoom in',
    });
    await waitFor(() =>
      expect(within(carousel).getByText(/^\d+%$/)).toBeVisible(),
    );
    await userEvent.click(zoomIn);
    await userEvent.click(zoomIn);
    // With the focus on Zoom in, an arrow pans the picture, and the carousel stays.
    await expect(zoomIn).toHaveFocus();
    const fromControls = room.scrollLeft;
    await userEvent.keyboard('{ArrowRight}');
    await expect(status).toHaveTextContent('1 of 3');
    await waitFor(() => expect(room.scrollLeft).toBeGreaterThan(fromControls));
    room.focus();
    const left = room.scrollLeft;
    await userEvent.keyboard('{ArrowRight}');
    await expect(status).toHaveTextContent('1 of 3');
    await waitFor(() => expect(room.scrollLeft).toBeGreaterThan(left));

    // A drag on the zoomed picture, as the carousel's own drag stories make one, pans it and does
    // not turn the carousel.
    const panned = room.scrollLeft;
    const release = await dragSideways(
      room,
      -room.getBoundingClientRect().width * 0.4,
    );
    await release();
    await pause(AFTER_RELEASE_MS);
    await expect(status).toHaveTextContent('1 of 3');
    await expect(room.scrollLeft).toBeGreaterThan(panned);
    // A drag that starts on the controls, here on the scale in words, drags no carousel either.
    const releaseOnControls = await dragSideways(
      within(carousel).getByText(/^\d+%$/),
      -room.getBoundingClientRect().width * 0.4,
    );
    await releaseOnControls();
    await pause(AFTER_RELEASE_MS);
    await expect(status).toHaveTextContent('1 of 3');

    // Turned away from while zoomed in, it is fitted when it comes back.
    const next = within(carousel).getByRole('button', { name: 'Next' });
    await userEvent.click(next);
    await expect(status).toHaveTextContent('2 of 3');
    await userEvent.click(
      within(carousel).getByRole('button', { name: 'Previous' }),
    );
    await expect(status).toHaveTextContent('1 of 3');
    await expect(room).toHaveAttribute('tabindex', '-1');

    // Fitted, the arrows turn the carousel.
    room.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(status).toHaveTextContent('2 of 3');
  },
};

/**
 * A slide of the mixed set: a picture, two that share one view, two that each hold their own, one
 * whose dialog shows a picture, or a stand-in for a video.
 */
type MixedItem = Readonly<{
  id: string;
  kind: 'picture' | 'shared' | 'separate' | 'dialog' | 'video';
}>;

const MIXED: readonly MixedItem[] = [
  { id: 'first', kind: 'picture' },
  { id: 'second', kind: 'picture' },
  { id: 'video', kind: 'video' },
  { id: 'shared', kind: 'shared' },
  { id: 'separate', kind: 'separate' },
  { id: 'dialog', kind: 'dialog' },
];

const MixedSlide = ({ item }: { item: MixedItem }) => {
  const [view, setView] = useState<ZoomablePictureView | null>(null);
  const [isAlone, setIsAlone] = useState(false);
  const picture = (name: string, width = 1600) => (
    <ZoomablePicture
      src={FITTED}
      alt={name}
      width={width}
      height={(width * 3) / 4}
      {...(item.kind === 'shared' ? { view, onViewChange: setView } : {})}
    />
  );
  switch (item.kind) {
    case 'video':
      return (
        <video controls aria-label='Video' className='size-full'>
          <track kind='captions' />
        </video>
      );
    case 'shared':
    case 'separate':
      return (
        <div className='grid size-full grid-cols-2 gap-2'>
          {picture(`${item.id} left`, 800)}
          {!isAlone && picture(`${item.id} right`)}
          {item.kind === 'separate' && (
            <button type='button' hidden onClick={() => setIsAlone(true)}>
              Leave the left alone
            </button>
          )}
        </div>
      );
    case 'dialog':
      return (
        <DialogTrigger>
          <Button>Open the picture</Button>
          <DialogModal>
            <Dialog title='The harbor' closeLabel='Close'>
              <div className='h-60'>{picture('In the dialog')}</div>
            </Dialog>
          </DialogModal>
        </DialogTrigger>
      );
    case 'picture':
      return picture(item.id);
  }
};

const MixedGallery = () => {
  const state = useCarouselState({ items: MIXED });
  return (
    <Carousel
      {...carouselText}
      state={state}
      aria-label='Harbor'
      shape={{ width: 4, height: 3 }}
      renderSlide={(item) => <MixedSlide item={item} />}
      className='h-[28rem] max-w-xl'
    />
  );
};

/**
 * In a carousel, the frame draws the controls of the slide shown, so they stand still while the
 * slides turn, are the same elements on the next picture, and keep the focus. They act on the
 * picture shown. A slide with nothing to zoom has none, and the carousel takes the focus they
 * held. Two pictures that share a view have one set, which zooms both and can always take the view
 * out again, though the pictures fit at different scales; two that share none each keep their own,
 * as does a picture in a dialog that a slide opens.
 */
export const ControlsStandStill: Story = {
  render: () => <MixedGallery />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const carousel = canvas.getByRole('region', { name: 'Harbor' });
    const zoomIn = () =>
      within(carousel).queryAllByRole('button', { name: 'Zoom in' });
    const percent = () => within(carousel).getByText(/^\d+%$/).textContent;
    const next = within(carousel).getByRole('button', { name: 'Next' });
    await waitFor(() => expect(zoomIn()).toHaveLength(1));
    const [control] = zoomIn();
    if (control === undefined) {
      throw new Error('The carousel has no zoom controls.');
    }
    const fitted = percent();

    // The controls take the picture's keys: zoomed in, then fitted again.
    control.focus();
    await userEvent.keyboard('+');
    await expect(percent()).not.toBe(fitted);
    await userEvent.keyboard('0');
    await expect(percent()).toBe(fitted);

    // An arrow turns the carousel from them: they do not move with the slides, and keep the focus.
    const place = control.getBoundingClientRect().left;
    await userEvent.keyboard('{ArrowRight}');
    for (let frame = 0; frame < 10; frame += 1) {
      await nextFrame(view);
      await expect(control.getBoundingClientRect().left).toBe(place);
    }
    await expect(zoomIn()).toEqual([control]);
    await expect(control).toHaveFocus();
    // They zoom the picture now shown, and no other.
    await userEvent.keyboard('+');
    await expect(roomNamed(carousel, 'second')).toHaveAttribute(
      'tabindex',
      '0',
    );
    await userEvent.keyboard('0');

    // A video has none, and the carousel takes the focus they held, so an arrow still turns it.
    await userEvent.keyboard('{ArrowRight}');
    await expect(zoomIn()).toHaveLength(0);
    await expect(carousel).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');

    // Two that share a view: one set, which zooms the one with the smaller fit, and then both.
    await waitFor(() => expect(zoomIn()).toHaveLength(1));
    const isZoomed = (name: string) =>
      roomNamed(carousel, name).getAttribute('tabindex') === '0';
    await userEvent.click(
      within(carousel).getByRole('button', { name: 'Zoom in' }),
    );
    await expect([isZoomed('shared left'), isZoomed('shared right')]).toEqual([
      false,
      true,
    ]);
    await userEvent.click(
      within(carousel).getByRole('button', { name: 'Actual size' }),
    );
    await expect([isZoomed('shared left'), isZoomed('shared right')]).toEqual([
      true,
      true,
    ]);
    await userEvent.click(
      within(carousel).getByRole('button', { name: 'Fit' }),
    );
    await expect([isZoomed('shared left'), isZoomed('shared right')]).toEqual([
      false,
      false,
    ]);

    // Two that share none: a set each, in its own picture.
    await userEvent.click(next);
    await waitFor(() => expect(zoomIn()).toHaveLength(2));
    await userEvent.click(zoomIn()[0] ?? next);
    await expect([
      isZoomed('separate left'),
      isZoomed('separate right'),
    ]).toEqual([true, false]);

    // One of them leaves while the other's own controls hold the focus: the frame draws that one's
    // controls from then on, and the carousel takes the focus the old ones held.
    zoomIn()[0]?.focus();
    within(carousel).getByText('Leave the left alone').click();
    await waitFor(() => expect(zoomIn()).toHaveLength(1));
    await expect(carousel).toHaveFocus();

    // A dialog a slide opens is not in the frame: its picture has its own controls.
    await userEvent.click(next);
    await expect(zoomIn()).toHaveLength(0);
    await userEvent.click(
      within(carousel).getByRole('button', { name: 'Open the picture' }),
    );
    const dialog = await within(canvasElement.ownerDocument.body).findByRole(
      'dialog',
      { name: 'The harbor' },
    );
    await within(dialog).findByRole('button', { name: 'Zoom in' });
    // A drag in the dialog is the dialog's, and does not turn the carousel under it.
    await dragBy(roomNamed(dialog, 'In the dialog'), { x: 300, y: 0 });
    await nextFrames(view);
    await expect(
      within(carousel)
        .getByText('Open the picture')
        .closest('[aria-roledescription]'),
    ).not.toHaveAttribute('inert');
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Close' }),
    );
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  },
};

/** An app's own controls for a picture: a toggle that shows the faces in it, and a menu. */
const FaceActions = ({
  isShown,
  onShow,
}: {
  isShown: boolean;
  onShow: (isShown: boolean) => void;
}) => (
  <>
    <TooltipTrigger>
      <IconToggle
        size='sm'
        aria-label='Show faces'
        isSelected={isShown}
        onChange={onShow}
      >
        {() => <IconFaceId aria-hidden className='size-4' />}
      </IconToggle>
      <Tooltip>Show faces</Tooltip>
    </TooltipTrigger>
    <MenuTrigger>
      <IconButton size='sm' aria-label='More'>
        <IconDots aria-hidden className='size-4' />
      </IconButton>
      <Menu aria-label='More'>
        <MenuItem id='faces' onAction={() => onShow(!isShown)}>
          {isShown ? 'Hide the faces' : 'Show the faces'}
        </MenuItem>
        <MenuItem id='copy'>Copy</MenuItem>
        <MenuItem id='print'>Print</MenuItem>
      </Menu>
    </MenuTrigger>
  </>
);

/** The pipe in the bar that holds a control: the bar's one decoration beside its icons. */
const pipesBeside = (control: HTMLElement) =>
  [...(control.parentElement?.children ?? [])].filter(
    (child) => child.localName === 'span' && child.ariaHidden === 'true',
  );

const PictureWithActions = () => {
  const [isShown, setIsShown] = useState(false);
  return (
    <div className='flex flex-wrap gap-3'>
      <div className='h-[360px] w-[480px]'>
        <ZoomablePicture
          src={FITTED}
          alt='The harbor at dusk'
          width={1600}
          height={1200}
          actions={<FaceActions isShown={isShown} onShow={setIsShown} />}
        />
      </div>
      <div className='h-[240px] w-[160px]'>
        <ZoomablePicture
          src={FITTED}
          alt='In a narrow room'
          width={1600}
          height={1200}
          actions={<FaceActions isShown={isShown} onShow={setIsShown} />}
        />
      </div>
      <div className='h-[360px] w-[480px]'>
        <ZoomablePicture
          src={FITTED}
          alt='With none'
          width={1600}
          height={1200}
          actions={null}
        />
      </div>
    </div>
  );
};

/**
 * The app's own controls stand after the zoom controls, set apart by a pipe; with none there is no
 * pipe. Space and Enter press them and leave the picture as it is, the zoom keys on them zoom it,
 * and the keys in a menu one of them opens are the menu's. In a room too narrow for one row, the
 * bar wraps and stays inside it.
 */
export const WithActions: Story = {
  render: () => <PictureWithActions />,
  play: async ({ canvasElement, userEvent }) => {
    const rooms = ['The harbor at dusk', 'In a narrow room', 'With none'].map(
      (name) => roomNamed(canvasElement, name).parentElement,
    );
    const [wide, narrow, none] = rooms;
    if (!wide || !narrow || !none) {
      throw new Error('A picture is missing.');
    }
    const toggle = await within(wide).findByRole('button', {
      name: 'Show faces',
    });
    const actualSize = within(wide).getByRole('button', {
      name: 'Actual size',
    });
    const [pipe, ...others] = pipesBeside(toggle);
    await expect(others).toHaveLength(0);
    await expect(actualSize.nextElementSibling).toBe(pipe);
    await expect(pipe?.nextElementSibling).toBe(toggle);
    await expect(
      pipesBeside(within(none).getByRole('button', { name: 'Actual size' })),
    ).toHaveLength(0);

    const percent = () => within(wide).getByText(/^\d+%$/).textContent;
    const fitted = percent();
    toggle.focus();
    await userEvent.keyboard(' ');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(percent()).toBe(fitted);
    await userEvent.keyboard('+');
    const zoomed = percent();
    await expect(zoomed).not.toBe(fitted);

    await userEvent.click(within(wide).getByRole('button', { name: 'More' }));
    const page = within(canvasElement.ownerDocument.body);
    await page.findByRole('menu', { name: 'More' });
    await userEvent.keyboard('0');
    await expect(percent()).toBe(zoomed);
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(page.queryByRole('menu')).not.toBeInTheDocument(),
    );

    const box = narrow.getBoundingClientRect();
    for (const button of within(narrow).getAllByRole('button')) {
      const { left, right } = button.getBoundingClientRect();
      await expect(left).toBeGreaterThanOrEqual(box.left);
      await expect(right).toBeLessThanOrEqual(box.right);
    }
  },
};

type FacesItem = Readonly<{
  id: string;
  kind: 'faces' | 'compare' | 'plain';
}>;

const FACES: readonly FacesItem[] = [
  { id: 'first', kind: 'faces' },
  { id: 'second', kind: 'faces' },
  { id: 'compare', kind: 'compare' },
  { id: 'plain', kind: 'plain' },
];

const FacesSlide = ({ item }: { item: FacesItem }) => {
  const [isShown, setIsShown] = useState(false);
  const [view, setView] = useState<ZoomablePictureView | null>(null);
  const picture = (name: string, width = 1600) => (
    <ZoomablePicture
      src={FITTED}
      alt={name}
      width={width}
      height={(width * 3) / 4}
      actions={
        item.kind !== 'plain' && (
          <FaceActions isShown={isShown} onShow={setIsShown} />
        )
      }
      {...(item.kind === 'compare' ? { view, onViewChange: setView } : {})}
    />
  );
  return item.kind === 'compare' ? (
    <div className='grid size-full grid-cols-2 gap-2'>
      {picture('compare left', 800)}
      {picture('compare right')}
    </div>
  ) : (
    picture(item.id)
  );
};

const FacesGallery = () => {
  const state = useCarouselState({ items: FACES });
  return (
    <DialogTrigger>
      <Button>Open the photos</Button>
      <DialogModal>
        <Dialog title='Photos' closeLabel='Close'>
          <Carousel
            {...carouselText}
            state={state}
            aria-label='Harbor'
            shape={{ width: 4, height: 3 }}
            renderSlide={(item) => <FacesSlide item={item} />}
            className='h-80'
          />
        </Dialog>
      </DialogModal>
    </DialogTrigger>
  );
};

/**
 * In a carousel, here in a dialog, the app's controls stand in the frame's bar with the zoom
 * controls: still through a turn, keeping the focus, each for the slide shown, and drawn once for
 * two pictures that share a view. A slide that gives none has no pipe, and the carousel takes the
 * focus they held. Their tooltips show over the dialog, and an arrow in a menu of theirs does not
 * turn the carousel.
 */
export const ActionsInACarousel: Story = {
  render: () => <FacesGallery />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Open the photos' }),
    );
    const carousel = await page.findByRole('region', { name: 'Harbor' });
    const toggles = () =>
      within(carousel).queryAllByRole('button', { name: 'Show faces' });
    await waitFor(() => expect(toggles()).toHaveLength(1));
    const [toggle] = toggles();
    if (toggle === undefined) {
      throw new Error('The carousel has no toggle.');
    }

    // Reached by the keyboard, its tooltip shows over the dialog.
    within(carousel).getByRole('button', { name: 'Fit' }).focus();
    pressTab(canvasElement.ownerDocument);
    pressTab(canvasElement.ownerDocument);
    await expect(toggle).toHaveFocus();
    await expect(await page.findByRole('tooltip')).toBeVisible();
    await userEvent.keyboard(' ');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    // An arrow turns the carousel: the toggle stands still, keeps the focus, and is the next's.
    const place = toggle.getBoundingClientRect().left;
    await userEvent.keyboard('{ArrowRight}');
    for (let frame = 0; frame < 10; frame += 1) {
      await nextFrame(view);
      await expect(toggle.getBoundingClientRect().left).toBe(place);
    }
    await expect(toggles()).toEqual([toggle]);
    await expect(toggle).toHaveFocus();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');

    // An arrow in the menu is the menu's.
    await userEvent.click(
      within(carousel).getByRole('button', { name: 'More' }),
    );
    await page.findByRole('menu', { name: 'More' });
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(page.queryByRole('menu')).not.toBeInTheDocument(),
    );
    await expect(roomNamed(carousel, 'second')).toBeVisible();

    // An item that changes the picture gives the focus back to the menu's button, not the carousel.
    const more = within(carousel).getByRole('button', { name: 'More' });
    more.focus();
    await userEvent.keyboard('{Enter}');
    await page.findByRole('menu', { name: 'More' });
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(page.queryByRole('menu')).not.toBeInTheDocument(),
    );
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await nextFrames(view);
    await expect(more).toHaveFocus();

    // Two that share a view: once, for both.
    toggle.focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() =>
      expect(roomNamed(carousel, 'compare right')).toBeVisible(),
    );
    await expect(toggles()).toEqual([toggle]);
    await expect(toggle).toHaveFocus();
    await expect(pipesBeside(toggle)).toHaveLength(1);

    // None on the last: no pipe, and the carousel takes the focus, so an arrow still turns it.
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(toggles()).toHaveLength(0));
    await expect(
      pipesBeside(
        within(carousel).getByRole('button', { name: 'Actual size' }),
      ),
    ).toHaveLength(0);
    await expect(carousel).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => expect(toggles()).toHaveLength(1));
  },
};

/**
 * A picture in a box with a width and no set height: it fills the box it is given, which has no
 * height, so nothing shows, and it draws no controls to tab to; nothing hangs.
 */
export const NoSetHeight: Story = {
  render: () => (
    <div className='w-[480px]'>
      <ZoomablePicture
        src={FITTED}
        alt='The harbor at dusk'
        width={1600}
        height={1200}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const room = roomNamed(canvasElement, 'The harbor at dusk');
    await nextFrames(view);
    await expect(room.getBoundingClientRect().height).toBe(0);
    await expect(canvas.queryAllByRole('button')).toHaveLength(0);
  },
};

/** How long after the press the story's picture changes. */
const CHANGE_MS = 300;

/**
 * One zoomable picture given another, and then the first again: each starts fitted, and asks for
 * its own full size.
 */
const Album = () => {
  const [photo, setPhoto] = useState<'first' | 'second'>('first');
  const [asked, setAsked] = useState<readonly string[]>([]);
  return (
    <div className='flex flex-col items-start gap-3'>
      <div className='h-[360px] w-[480px]'>
        <ZoomablePicture
          src={photo === 'first' ? FITTED : svg(600, 450, 'Second')}
          alt={photo === 'first' ? 'The first photo' : 'The second photo'}
          width={1600}
          height={1200}
          onFullSizeWanted={() => setAsked((all) => [...all, photo])}
        />
      </div>
      {/* The change comes a moment after the press, from elsewhere, as a set read anew would,
          so the focus can be in the room as it arrives. */}
      <Button onPress={() => setTimeout(() => setPhoto('second'), CHANGE_MS)}>
        Show the second photo
      </Button>
      <Button onPress={() => setPhoto('first')}>Show the first photo</Button>
      <p className='text-canvas-foreground text-sm'>{`Shown: ${photo}`}</p>
      <p className='text-canvas-foreground text-sm'>
        {`Asked for: ${asked.join(', ') || 'nothing'}`}
      </p>
    </div>
  );
};

/**
 * A new picture (`src`) starts fitted, whatever the last one was zoomed to, and so does the first
 * one shown again after it; each asks anew.
 */
export const AnotherPicture: Story = {
  render: () => <Album />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const percent = () => within(canvasElement).getByText(/^\d+%$/).textContent;
    await waitFor(() => expect(percent()).toBe('30%'));
    await userEvent.click(canvas.getByRole('button', { name: 'Zoom in' }));
    await expect(percent()).toBe('45%');
    await expect(canvas.getByText('Asked for: first')).toBeVisible();
    // The room has the focus as the picture changes, from elsewhere: it keeps it.
    const room = roomNamed(canvasElement, 'The first photo');
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show the second photo' }),
    );
    room.focus();
    await expect(await canvas.findByText('Shown: second')).toBeVisible();
    await waitFor(() => expect(percent()).toBe('30%'));
    await expect(roomNamed(canvasElement, 'The second photo')).toBe(room);
    await expect(room).toHaveFocus();
    await expect(room).toHaveAttribute('tabindex', '-1');

    // The first photo shown again, the second left as it was: fitted, not at its old zoom.
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show the first photo' }),
    );
    await expect(canvas.getByText('Shown: first')).toBeVisible();
    await expect(percent()).toBe('30%');
    await expect(room).toHaveAttribute('tabindex', '-1');

    // The second photo again, zoomed in: it asks for its own full size.
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show the second photo' }),
    );
    await expect(await canvas.findByText('Shown: second')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Zoom in' }));
    await expect(canvas.getByText('Asked for: first, second')).toBeVisible();
  },
};

/** An address that is not a picture, so a full size given it never loads. */
const NOT_A_PICTURE = 'data:text/plain,not-a-picture';

/** A picture whose full size the app gives at once, and then gives anew. */
const FullSizeAnew = () => {
  const [fullSizeSrc, setFullSizeSrc] = useState(FULL);
  return (
    <div className='flex flex-col items-start gap-3'>
      <div className='h-[360px] w-[480px]'>
        <ZoomablePicture
          src={FITTED}
          alt='The harbor at dawn'
          width={1600}
          height={1200}
          fullSizeSrc={fullSizeSrc}
        />
      </div>
      <Button onPress={() => setFullSizeSrc(NOT_A_PICTURE)}>
        Read the full size again
      </Button>
    </div>
  );
};

/**
 * A full-size picture given anew is drawn only once it has loaded, as the first one was: until
 * then the fitted picture shows under it. Here the new one never loads.
 */
export const NewFullSize: Story = {
  render: () => <FullSizeAnew />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const room = roomNamed(canvasElement, 'The harbor at dawn');
    const fullSize = () =>
      room.querySelector<HTMLImageElement>('img[aria-hidden]');
    await waitFor(() => expect(fullSize()?.style.opacity).toBe('1'));
    await userEvent.click(
      canvas.getByRole('button', { name: 'Read the full size again' }),
    );
    // Once the browser has given up on it, the new one is still not drawn.
    await waitFor(async () => {
      const picture = fullSize();
      await expect(picture?.getAttribute('src')).toBe(NOT_A_PICTURE);
      await expect(picture?.complete).toBe(true);
    });
    await expect(fullSize()?.naturalWidth).toBe(0);
    await expect(fullSize()?.style.opacity).toBe('0');
  },
};

/**
 * In a right-to-left page the picture zooms as in a left-to-right one: its room is laid out left to
 * right, so Zoom in keeps the room's middle where it was.
 */
export const RightToLeft: Story = {
  render: () => (
    <I18nProvider locale='ar-EG'>
      <div dir='rtl' className='h-[360px] w-[480px]'>
        <ZoomablePicture
          src={FITTED}
          alt='The harbor at dawn'
          width={1600}
          height={1200}
        />
      </div>
    </I18nProvider>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const room = roomNamed(canvasElement, 'The harbor at dawn');
    const zoomIn = await within(canvasElement).findByRole('button', {
      name: 'Zoom in',
    });
    await waitFor(() => expect(room.getBoundingClientRect().width).toBe(480));
    await nextFrames(view);
    await userEvent.click(zoomIn);
    await nextFrames(view);
    await expect(room.scrollLeft).toBeCloseTo(800 * 0.45 - 240, 0);
    await expect(room.scrollTop).toBeCloseTo(600 * 0.45 - 180, 0);
  },
};

type SideProps = {
  name: string;
  /** The room's size. */
  className: string;
  view: ZoomablePictureView | null;
  onViewChange: (view: ZoomablePictureView | null) => void;
};

/** One of two pictures side by side, which reads its full size when it is asked for. */
const Side = ({ name, className, view, onViewChange }: SideProps) => {
  const [fullSizeSrc, setFullSizeSrc] = useState<string>();
  return (
    <figure aria-label={name} className='flex flex-col items-start gap-2'>
      <div className={className}>
        <ZoomablePicture
          src={FITTED}
          alt={`The harbor, ${name.toLowerCase()}`}
          width={1600}
          height={1200}
          fullSizeSrc={fullSizeSrc}
          onFullSizeWanted={() => setFullSizeSrc(FULL)}
          view={view}
          onViewChange={onViewChange}
        />
      </div>
      <figcaption className='text-canvas-foreground text-sm'>
        {fullSizeSrc === undefined ? 'Fitted only' : 'Full size asked for'}
      </figcaption>
    </figure>
  );
};

/** Two pictures side by side, in rooms of two sizes, given one view the page holds. */
const Compared = () => {
  const [view, setView] = useState<ZoomablePictureView | null>(null);
  return (
    <div className='flex items-start gap-4'>
      <Side
        name='Before'
        className='h-[240px] w-[320px]'
        view={view}
        onViewChange={setView}
      />
      <Side
        name='After'
        className='h-[300px] w-[400px]'
        view={view}
        onViewChange={setView}
      />
    </div>
  );
};

/**
 * Two pictures side by side, given one view the page holds, zoom and pan as one: a zoom or a pan
 * of either is both's, each at the same scale of its own pixels with the same point of it at its
 * room's middle, though their rooms differ. A picture zoomed by the other's asks for its own full
 * size; Fit on either fits both. A view zoomed in less than a picture's fit shows that one fitted,
 * and it takes no step out, by its controls, its keys or the wheel alike.
 */
export const SideBySide: Story = {
  render: () => <Compared />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const side = (name: string) => {
      const figure = canvas.getByRole('figure', { name });
      return {
        room: roomNamed(figure, `The harbor, ${name.toLowerCase()}`),
        button: (label: string) =>
          within(figure).getByRole('button', { name: label }),
        percent: () => within(figure).getByText(/^\d+%$/).textContent,
        caption: () => within(figure).getByText(/^F/),
      };
    };
    const before = side('Before');
    const after = side('After');
    await waitFor(() => expect(before.percent()).toBe('20%'));
    await waitFor(() => expect(after.percent()).toBe('25%'));

    // Zoom in on Before, a step of its own from 20%: both show 30%, with the picture's middle at
    // each room's (160 by 120 in Before's, 200 by 150 in After's).
    await userEvent.click(before.button('Zoom in'));
    await expect(before.percent()).toBe('30%');
    await expect(after.percent()).toBe('30%');
    await nextFrames(view);
    await expect(before.room.scrollLeft).toBeCloseTo(800 * 0.3 - 160, 0);
    await expect(before.room.scrollTop).toBeCloseTo(600 * 0.3 - 120, 0);
    await expect(after.room.scrollLeft).toBeCloseTo(800 * 0.3 - 200, 0);
    await expect(after.room.scrollTop).toBeCloseTo(600 * 0.3 - 150, 0);

    // An arrow pans Before a tenth of its room, 32 pixels; After follows by as many of the
    // picture's.
    before.room.focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(before.room.scrollLeft).toBeCloseTo(80 + 32, 0));
    await waitFor(() => expect(after.room.scrollLeft).toBeCloseTo(40 + 32, 0));
    // Another goes past where After can follow: it stops at its end, 80 (its 480 in a room of
    // 400), and does not hold Before back.
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(before.room.scrollLeft).toBeCloseTo(144, 0));
    await waitFor(() => expect(after.room.scrollLeft).toBeCloseTo(80, 0));
    await nextFrames(view);
    await expect(before.room.scrollLeft).toBeCloseTo(144, 0);

    // A drag on After pans both, back to the picture's middle.
    await dragBy(after.room, { x: 40, y: 0 });
    await waitFor(() => expect(after.room.scrollLeft).toBeCloseTo(40, 0));
    await waitFor(() => expect(before.room.scrollLeft).toBeCloseTo(80, 0));

    // Zoomed past the fitted picture's 600 pixels (720 at 45%), each asks for its full size.
    await expect(after.caption()).toHaveTextContent('Fitted only');
    await userEvent.click(before.button('Zoom in'));
    await expect(after.percent()).toBe('45%');
    await waitFor(() =>
      expect(after.caption()).toHaveTextContent('Full size asked for'),
    );
    await expect(before.caption()).toHaveTextContent('Full size asked for');

    // Fit on After fits both.
    await userEvent.click(after.button('Fit'));
    await expect(before.percent()).toBe('20%');
    await expect(after.percent()).toBe('25%');
    await expect(before.room).toHaveAttribute('tabindex', '-1');

    // The wheel on Before zooms it to 22%, which is less than After's fit: After stays fitted.
    zoomWheel(before.room, -10, 160, 120);
    await waitFor(() => expect(before.percent()).toBe('22%'));
    await expect(after.percent()).toBe('25%');
    await expect(after.room).toHaveAttribute('tabindex', '-1');
    // After, fitted, takes no step out: its Fit says why, and its `0`, its `-` and the wheel out
    // leave Before at 22%.
    await expect(after.button('Fit')).toHaveAttribute('aria-disabled', 'true');
    after.room.focus();
    await userEvent.keyboard('0');
    await userEvent.keyboard('-');
    zoomWheel(after.room, 100, 200, 150);
    await nextFrames(view);
    await expect(before.percent()).toBe('22%');
    // Before's Fit fits both.
    await userEvent.click(before.button('Fit'));
    await expect(before.percent()).toBe('20%');
  },
};

const GROUPED = [
  { name: 'North pier', width: 1600 },
  { name: 'South pier', width: 800 },
  { name: 'Lighthouse', width: 1600 },
];

const Grouped = () => {
  const [view, setView] = useState<ZoomablePictureView | null>(null);
  const [isShown, setIsShown] = useState(false);
  const [count, setCount] = useState(GROUPED.length);
  return (
    <div className='flex flex-col items-start gap-3'>
      <ZoomablePictureGroup className='grid h-80 w-[640px] grid-cols-3 gap-2'>
        {GROUPED.slice(0, count).map(({ name, width }) => (
          <ZoomablePicture
            key={name}
            src={FITTED}
            alt={name}
            width={width}
            height={(width * 3) / 4}
            view={view}
            onViewChange={setView}
            actions={<FaceActions isShown={isShown} onShow={setIsShown} />}
          />
        ))}
      </ZoomablePictureGroup>
      <Button onPress={() => setCount((shown) => shown - 1)}>
        Take the last away
      </Button>
    </div>
  );
};

/**
 * Pictures side by side in a group, sharing a view: one set of controls for them all, in the
 * group's corner, with the app's own drawn once. They zoom every picture, and stay as pictures
 * leave, down to one.
 */
export const InAGroup: Story = {
  render: () => <Grouped />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const zoomIns = () => canvas.queryAllByRole('button', { name: 'Zoom in' });
    const isZoomed = (name: string) =>
      roomNamed(canvasElement, name).getAttribute('tabindex') === '0';
    await waitFor(() => expect(zoomIns()).toHaveLength(1));
    const [zoomIn] = zoomIns();
    const toggle = canvas.getByRole('button', { name: 'Show faces' });
    const group = roomNamed(canvasElement, 'North pier').parentElement
      ?.parentElement;
    const bar = toggle.parentElement;
    if (!zoomIn || !group || !bar) {
      throw new Error('The group has no controls.');
    }
    // In the group's corner, as far from its edges as from a picture's.
    const corner = group.getBoundingClientRect();
    const place = bar.getBoundingClientRect();
    await expect([
      corner.right - place.right,
      corner.bottom - place.bottom,
    ]).toEqual([8, 8]);

    await userEvent.click(canvas.getByRole('button', { name: 'Actual size' }));
    await expect(GROUPED.map(({ name }) => isZoomed(name))).toEqual([
      true,
      true,
      true,
    ]);
    await userEvent.click(canvas.getByRole('button', { name: 'Fit' }));
    await expect(GROUPED.map(({ name }) => isZoomed(name))).toEqual([
      false,
      false,
      false,
    ]);

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    const less = canvas.getByRole('button', { name: 'Take the last away' });
    await userEvent.click(less);
    await userEvent.click(less);
    await expect(canvas.queryAllByRole('img')).toHaveLength(1);
    await expect(zoomIns()).toEqual([zoomIn]);
  },
};

const LINED_UP = ['North pier', 'South pier'];

const LinedUp = () => {
  const [view, setView] = useState<ZoomablePictureView | null>(null);
  const [isAlone, setIsAlone] = useState(false);
  return (
    <div className='flex flex-col items-start gap-3'>
      <IconToggle
        aria-label='Move North pier on its own'
        isSelected={isAlone}
        onChange={setIsAlone}
      >
        {() => <IconArrowsMove aria-hidden className='size-4' />}
      </IconToggle>
      <ZoomablePictureGroup className='flex gap-2'>
        {LINED_UP.map((name, index) => (
          <div key={name} className='h-[240px] w-[320px]'>
            <ZoomablePicture
              src={FITTED}
              alt={name}
              width={1600}
              height={1200}
              view={view}
              viewKey={name}
              onViewChange={setView}
              isMovedAlone={isAlone && index === 0}
            />
          </div>
        ))}
      </ZoomablePictureGroup>
    </div>
  );
};

/**
 * One picture moved on its own, to line it up with the other: with Shift held, by a drag or an
 * arrow, or by any pan while the app says so. The two then pan and zoom together with the distance
 * kept, at every scale and past an edge that stops one of them; Fit puts them back in line.
 */
export const MovedOnItsOwn: Story = {
  render: () => <LinedUp />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const north = roomNamed(canvasElement, 'North pier');
    const south = roomNamed(canvasElement, 'South pier');
    const press = (name: string) =>
      userEvent.click(canvas.getByRole('button', { name }));
    /** Where the two rooms are scrolled to: north's left and top, then south's. */
    const isAt = (...places: readonly number[]) =>
      waitFor(() => {
        const now = [north, south].flatMap((room) => [
          room.scrollLeft,
          room.scrollTop,
        ]);
        // Within two pixels, as the browser rounds each scroll.
        void expect(
          now.map((place, index) => {
            const wanted = places[index] ?? 0;
            return Math.abs(place - wanted) < 2 ? wanted : place;
          }),
        ).toEqual(places);
      });
    await canvas.findByRole('button', { name: 'Actual size' });
    await press('Actual size');
    await isAt(640, 480, 640, 480);

    // In whole pixels a step, as a pointer moves: the browser rounds each scroll.
    // Shift and a drag: north alone. Without Shift, both, with the distance kept.
    await dragBy(north, { x: -40, y: -24, shiftKey: true });
    await isAt(680, 504, 640, 480);
    await dragBy(south, { x: 96, y: 0 });
    await isAt(584, 504, 544, 480);
    await dragBy(north, { x: -16, y: 0 });
    await isAt(600, 504, 560, 480);
    await dragBy(north, { x: 16, y: 0 });
    await isAt(584, 504, 544, 480);

    // A step in and out: each keeps its own point in the middle.
    await press('Zoom in');
    await isAt(956, 816, 896, 780);
    await press('Zoom out');
    await isAt(584, 504, 544, 480);

    // Shift and an arrow, then the app's toggle and an arrow: a tenth of the room each.
    north.focus();
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    await isAt(616, 504, 544, 480);
    await press('Move North pier on its own');
    await expect(getComputedStyle(north).cursor).toBe('move');
    north.focus();
    await userEvent.keyboard('{ArrowRight}');
    await isAt(648, 504, 544, 480);
    await press('Move North pier on its own');
    // On the bar, which stands for both, an arrow moves both, Shift or not.
    canvas.getByRole('button', { name: 'Fit' }).focus();
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    await isAt(680, 504, 576, 480);
    await userEvent.keyboard('{ArrowLeft}');
    await isAt(648, 504, 544, 480);

    // South goes on to its end, where north stopped before it; north is back in its place after.
    await dragBy(south, { x: -904, y: 0 });
    await isAt(1280, 504, 1280, 480);
    // Moved down alone while it is stopped there, north keeps its distance across.
    await dragBy(north, { x: 0, y: -16, shiftKey: true });
    await isAt(1280, 520, 1280, 480);
    await dragBy(south, { x: 200, y: 0 });
    await isAt(1184, 520, 1080, 480);
    // Dragged back from its end itself, north waits there until south is in line with it.
    await dragBy(south, { x: -200, y: 0 });
    await isAt(1280, 520, 1280, 480);
    await dragBy(north, { x: 16, y: 0 });
    await isAt(1280, 520, 1264, 480);
    await dragBy(north, { x: 184, y: 0 });
    await isAt(1184, 520, 1080, 480);

    await press('Fit');
    await press('Actual size');
    await isAt(640, 480, 640, 480);
  },
};

/**
 * The view the page holds, which it keeps whatever is asked: zoomed in from the fitted 30%, though
 * not past the fitted picture's 600 pixels (576 of its 1600).
 */
const HELD: ZoomablePictureView = { scale: 0.36, center: { x: 0.5, y: 0.5 } };

/** Another picture of the same size. */
const OTHER = svg(600, 450, 'Other');

/** What a picture last asked for, in words. */
const askedText = (asked: ZoomablePictureView | null | undefined) =>
  asked === undefined
    ? 'Nothing asked for'
    : asked === null
      ? 'Asked to fit'
      : `Asked for ${asPercent(asked.scale)}, ${asPercent(asked.center.x)} across`;

/**
 * A picture whose view the page holds and never changes, what the picture asked for, and buttons
 * that give it another picture and turn it away, as a carousel does.
 */
const Held = () => {
  const [asked, setAsked] = useState<ZoomablePictureView | null>();
  const [count, setCount] = useState(0);
  const [src, setSrc] = useState(FITTED);
  const [isCurrent, setIsCurrent] = useState(true);
  const [isFullSizeAsked, setIsFullSizeAsked] = useState(false);
  return (
    <div className='flex flex-col items-start gap-3'>
      <div className='h-[360px] w-[480px]'>
        <ZoomablePicture
          src={src}
          alt='The harbor at dusk'
          width={1600}
          height={1200}
          isCurrent={isCurrent}
          onFullSizeWanted={() => setIsFullSizeAsked(true)}
          view={HELD}
          onViewChange={(next) => {
            setAsked(next);
            setCount((n) => n + 1);
          }}
        />
      </div>
      <div className='flex gap-2'>
        <Button onPress={() => setSrc(OTHER)}>Show another picture</Button>
        <Button onPress={() => setIsCurrent(false)}>Turn it away</Button>
      </div>
      <p className='text-canvas-foreground text-sm'>{askedText(asked)}</p>
      <p className='text-canvas-foreground text-sm'>{`${count} asked`}</p>
      <p className='text-canvas-foreground text-sm'>
        {isFullSizeAsked ? 'Full size asked for' : 'Fitted only'}
      </p>
    </div>
  );
};

/**
 * A view the page holds is what the picture shows: a pan, a zoom or Fit is asked for, once each,
 * and undone while the page keeps its view, as a controlled field's typing is; a zoom past the
 * fitted picture's pixels that the page does not take asks for no full size. The view is the
 * page's to reset: another picture, or the picture turned away from, keeps it.
 */
export const HeldByThePage: Story = {
  render: () => <Held />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const room = roomNamed(canvasElement, 'The harbor at dusk');
    const percent = () => within(canvasElement).getByText(/^\d+%$/).textContent;
    // At 36%, the picture 576 by 432 in a room 480 by 360, its middle at the room's.
    const isAtTheView = async () => {
      await expect(percent()).toBe('36%');
      await expect(room.scrollLeft).toBeCloseTo(288 - 240, 0);
      await expect(room.scrollTop).toBeCloseTo(216 - 180, 0);
    };
    await waitFor(() => expect(percent()).toBe('36%'));
    await nextFrames(view);
    await isAtTheView();

    // An arrow asks for a pan of a tenth of the room, to its end (96, so 58% across), once; the
    // page keeps its view, so the room goes back.
    room.focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() =>
      expect(canvas.getByText('Asked for 36%, 58% across')).toBeVisible(),
    );
    await waitFor(() => expect(room.scrollLeft).toBeCloseTo(48, 0));
    await nextFrames(view);
    await expect(room.scrollLeft).toBeCloseTo(48, 0);
    await expect(canvas.getByText('1 asked')).toBeVisible();

    // Zoom in (to 45%, past the fitted picture's pixels) and Fit are asked for; the picture stays
    // at the page's view, and asks for no full size.
    await userEvent.click(canvas.getByRole('button', { name: 'Zoom in' }));
    await expect(canvas.getByText('Asked for 45%, 50% across')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Fit' }));
    await expect(canvas.getByText('Asked to fit')).toBeVisible();
    await nextFrames(view);
    await isAtTheView();
    await expect(canvas.getByText('3 asked')).toBeVisible();
    await expect(canvas.getByText('Fitted only')).toBeVisible();

    // Another picture, and the picture turned away from, keep the page's view, and ask nothing.
    await userEvent.click(
      canvas.getByRole('button', { name: 'Show another picture' }),
    );
    await waitFor(() =>
      expect(
        canvasElement.querySelector('img[alt="The harbor at dusk"]'),
      ).toHaveAttribute('src', OTHER),
    );
    await nextFrames(view);
    await isAtTheView();
    await userEvent.click(canvas.getByRole('button', { name: 'Turn it away' }));
    await nextFrames(view);
    await isAtTheView();
    await expect(canvas.getByText('3 asked')).toBeVisible();
  },
};

/** A picture holding its own view, which it reports, in a room the button widens. */
const Widened = () => {
  const [asked, setAsked] = useState<ZoomablePictureView | null>();
  const [isWide, setIsWide] = useState(false);
  return (
    <div className='flex flex-col items-start gap-3'>
      <div className={isWide ? 'h-[360px] w-[640px]' : 'h-[360px] w-[480px]'}>
        <ZoomablePicture
          src={FITTED}
          alt='The harbor at night'
          width={1600}
          height={1200}
          onViewChange={setAsked}
        />
      </div>
      <Button onPress={() => setIsWide(true)}>Widen the room</Button>
      <p className='text-canvas-foreground text-sm'>{askedText(asked)}</p>
    </div>
  );
};

/**
 * A picture that holds its own view reports it as it changes, and keeps the point at its room's
 * middle as the room is resized.
 */
export const KeepsItsMiddleAsItsRoomIsResized: Story = {
  render: () => <Widened />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const room = roomNamed(canvasElement, 'The harbor at night');
    const percent = () => within(canvasElement).getByText(/^\d+%$/).textContent;
    await waitFor(() => expect(percent()).toBe('30%'));
    room.focus();
    await userEvent.keyboard('1');
    await expect(canvas.getByText('Asked for 100%, 50% across')).toBeVisible();
    await nextFrames(view);
    await expect(room.scrollLeft).toBeCloseTo(800 - 240, 0);
    // An arrow pans a tenth of the room: the room's middle is the picture's 848, 53% across.
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() =>
      expect(canvas.getByText('Asked for 100%, 53% across')).toBeVisible(),
    );
    // Widened to 640, the room keeps the picture's 848 at its middle.
    await userEvent.click(
      canvas.getByRole('button', { name: 'Widen the room' }),
    );
    await waitFor(() => expect(room.clientWidth).toBe(640));
    await waitFor(() => expect(room.scrollLeft).toBeCloseTo(848 - 320, 0));
  },
};

/**
 * A picture zoomed in, panned away and back, fitted, and zoomed in the same way again is drawn at
 * the point it zoomed to, not from its corner.
 */
export const ZoomsAgainAfterAPanBack: Story = {
  render: () => <Photo />,
  play: async ({ canvasElement, userEvent }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const room = roomNamed(canvasElement, 'The harbor at dawn');
    const percent = () => within(canvasElement).getByText(/^\d+%$/).textContent;
    await waitFor(() => expect(percent()).toBe('30%'));
    room.focus();
    await userEvent.keyboard('1');
    await nextFrames(view);
    await expect(room.scrollLeft).toBeCloseTo(560, 0);
    // Each pan is reported once its scroll is, a frame later: two presses in one frame are one
    // scroll, and no pan.
    await userEvent.keyboard('{ArrowRight}');
    await expect(room.scrollLeft).toBeCloseTo(608, 0);
    await nextFrames(view);
    await userEvent.keyboard('{ArrowLeft}');
    await expect(room.scrollLeft).toBeCloseTo(560, 0);
    await nextFrames(view);
    await userEvent.keyboard('0');
    await expect(percent()).toBe('30%');
    await nextFrames(view);
    await userEvent.keyboard('1');
    await expect(percent()).toBe('100%');
    await nextFrames(view);
    await expect(room.scrollLeft).toBeCloseTo(560, 0);
    await expect(room.scrollTop).toBeCloseTo(420, 0);
  },
};

/** The pictures the story's app has for one photo, the first of which does not load. */
const FALLBACKS = [NOT_A_PICTURE, FITTED];

/**
 * A picture that moves to the next picture the app has when one fails to load, and says when the
 * full size fails.
 */
const FallsBack = () => {
  const [index, setIndex] = useState(0);
  const [fullSizeSrc, setFullSizeSrc] = useState<string>();
  const [hasFullSizeFailed, setHasFullSizeFailed] = useState(false);
  const src = FALLBACKS[index];
  return (
    <div className='flex flex-col items-start gap-3'>
      <div className='h-[360px] w-[480px]'>
        {src === undefined ? (
          <p className='text-canvas-foreground text-sm'>
            The picture could not be shown
          </p>
        ) : (
          <ZoomablePicture
            src={src}
            alt='The harbor at noon'
            width={1600}
            height={1200}
            onError={() => setIndex((at) => at + 1)}
            fullSizeSrc={fullSizeSrc}
            onFullSizeWanted={() => setFullSizeSrc(NOT_A_PICTURE)}
            onFullSizeError={() => setHasFullSizeFailed(true)}
          />
        )}
      </div>
      <p className='text-canvas-foreground text-sm'>
        {hasFullSizeFailed
          ? 'The full size could not be shown'
          : `Showing picture ${index + 1}`}
      </p>
    </div>
  );
};

/**
 * The app is told when a picture fails to load: here it gives the next picture it has, which is a
 * new picture. When the full size fails, the fitted picture stays shown, and the app says so.
 */
export const LoadFailures: Story = {
  render: () => <FallsBack />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const picture = () =>
      canvasElement.querySelector<HTMLImageElement>(
        'img[alt="The harbor at noon"]',
      );
    await waitFor(() => expect(picture()).toHaveAttribute('src', FITTED));
    await expect(canvas.getByText('Showing picture 2')).toBeVisible();
    await waitFor(() =>
      expect(within(canvasElement).getByText(/^\d+%$/)).toHaveTextContent(
        '30%',
      ),
    );
    await waitFor(() => expect(picture()?.complete).toBe(true));

    // Zoomed past the fitted picture's 600 pixels, it asks for the full size, which fails.
    const zoomIn = canvas.getByRole('button', { name: 'Zoom in' });
    await userEvent.click(zoomIn);
    await userEvent.click(zoomIn);
    await expect(
      await canvas.findByText('The full size could not be shown'),
    ).toBeVisible();
    const full =
      canvasElement.querySelector<HTMLImageElement>('img[aria-hidden]');
    await expect(full?.style.opacity).toBe('0');
    await expect(picture()).toBeVisible();
  },
};

/** A picture with a box drawn on it, a tenth of its size, from its middle. */
const WithABox = () => (
  <div className='h-[360px] w-[480px]'>
    <ZoomablePicture
      src={FITTED}
      alt='The harbor at dawn'
      width={1600}
      height={1200}
    >
      <div aria-hidden className='pointer-events-none absolute inset-0'>
        <div
          data-box
          className='absolute top-1/2 left-1/2 h-[10%] w-[10%] border-2 border-white'
        />
      </div>
    </ZoomablePicture>
  </div>
);

/**
 * What the app draws on the picture stands above it, inside its box, so a box placed in
 * percentages of the picture follows every zoom and pan.
 */
export const DrawnOn: Story = {
  render: () => <WithABox />,
  play: async ({ canvasElement, userEvent }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const room = roomNamed(canvasElement, 'The harbor at dawn');
    const box = canvasElement.querySelector<HTMLElement>('[data-box]');
    const picture = room.querySelector('img');
    const percent = () => within(canvasElement).getByText(/^\d+%$/).textContent;
    if (box === null || picture === null) {
      throw new Error('The story draws no box, or shows no picture.');
    }
    // Above the picture, in its box.
    await expect(
      picture.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    const where = () => {
      const roomBox = room.getBoundingClientRect();
      const drawn = box.getBoundingClientRect();
      return {
        left: drawn.left - roomBox.left,
        top: drawn.top - roomBox.top,
        width: drawn.width,
        height: drawn.height,
      };
    };

    // Fitted at 30%: the picture is the room, 480 by 360, and the box starts at its middle.
    await waitFor(() => expect(percent()).toBe('30%'));
    await expect(where()).toEqual({
      left: 240,
      top: 180,
      width: 48,
      height: 36,
    });

    // At the actual size the box is 160 by 120, its corner still at the room's middle.
    room.focus();
    await userEvent.keyboard('1');
    await nextFrames(view);
    await expect(where()).toEqual({
      left: 240,
      top: 180,
      width: 160,
      height: 120,
    });

    // A pan moves it with the picture.
    await userEvent.keyboard('{ArrowRight}');
    await nextFrames(view);
    await expect(where().left).toBeCloseTo(240 - 48, 0);
  },
};

/** A picture with a field drawn on it, as an app might name a face where its box is. */
const WithAField = () => (
  <div className='h-[360px] w-[480px]'>
    <ZoomablePicture
      src={FITTED}
      alt='The harbor at dawn'
      width={1600}
      height={1200}
    >
      <div className='absolute top-1/2 left-1/2'>
        <TextField label='Name this face' />
      </div>
    </ZoomablePicture>
  </div>
);

/**
 * A key typed in a field drawn on the picture is the field's: digits and `-` are typed, not zoomed,
 * and the arrows move the caret, not the picture.
 */
export const KeysInADrawnField: Story = {
  render: () => <WithAField />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const room = roomNamed(canvasElement, 'The harbor at dawn');
    const percent = () => within(canvasElement).getByText(/^\d+%$/).textContent;
    await waitFor(() => expect(percent()).toBe('30%'));
    const field = canvas.getByRole('textbox', { name: 'Name this face' });

    // Fitted, a digit typed in the field is the field's.
    await userEvent.click(field);
    await userEvent.keyboard('1');
    await expect(field).toHaveValue('1');
    await expect(percent()).toBe('30%');

    // Zoomed in, a press on the field still focuses it, and digits, `-` and an arrow are its own.
    room.focus();
    await userEvent.keyboard('1');
    await nextFrames(view);
    await expect(percent()).toBe('100%');
    const left = room.scrollLeft;
    await userEvent.click(field);
    await userEvent.keyboard('0-');
    await userEvent.keyboard('{ArrowLeft}');
    await nextFrames(view);
    await expect(field).toHaveValue('10-');
    await expect(percent()).toBe('100%');
    await expect(room.scrollLeft).toBe(left);
  },
};
