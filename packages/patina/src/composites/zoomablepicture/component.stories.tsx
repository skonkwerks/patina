import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { I18nProvider } from 'react-aria-components';
import { expect, waitFor, within } from 'storybook/test';

import { Button } from '../../aria/button/index.js';
import { nextFrames } from '../../internal/frame.testing.js';
import { pressTab } from '../../internal/keyboard.testing.js';
import { pause } from '../../internal/time.testing.js';
import {
  AFTER_RELEASE_MS,
  dragBy,
  dragSideways,
} from '../carousel/drag.testing.js';
import { Carousel, useCarouselState } from '../carousel/index.js';
import { carouselText } from '../carousel/pictures.testing.js';
import { ZoomablePicture } from './index.js';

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
    const zoomIn = await within(room.parentElement ?? room).findByRole(
      'button',
      { name: 'Zoom in' },
    );
    await waitFor(() =>
      expect(within(room.parentElement ?? room).getByText(/%$/)).toBeVisible(),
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
      within(room.parentElement ?? room).getByText(/%$/),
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
