import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import { Button } from '../aria/button/index.js';
import { nextFrames } from '../internal/frame.testing.js';
import { ScrollArea } from './index.js';

/** Enough lines to overflow the area. */
const Lines = () =>
  Array.from({ length: 40 }, (_, index) => (
    <p key={index} className='py-1 text-sm'>
      {`Line ${String(index + 1)}`}
    </p>
  ));

const meta = {
  title: 'Core/ScrollArea',
  component: ScrollArea,
  parameters: { layout: 'centered' },
  // Its content holds nothing the keyboard reaches, so it is named, and the keyboard reaches it.
  args: {
    children: <Lines />,
    className: 'h-48 w-64',
    'aria-label': 'Release notes',
  },
  decorators: [
    (Story) => (
      <div className='bg-surface text-surface-foreground border-surface-border rounded-lg border p-2'>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScrollArea>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The area's parts: its viewport (what scrolls), the bars' root, and the thumb. */
const partsOf = (canvasElement: HTMLElement) => {
  const viewport = canvasElement.querySelector<HTMLElement>('.scrollbar-drawn');
  const bars = canvasElement.querySelector<HTMLElement>('[data-scroll-bars]');
  const thumb = bars?.firstElementChild?.firstElementChild;
  if (viewport === null || bars === null || !(thumb instanceof HTMLElement)) {
    throw new Error('the scroll area has no viewport, bars or thumb');
  }
  return { viewport, bars, thumb };
};

/** A length the bars write, in pixels. */
const pixels = (bars: HTMLElement, name: string) =>
  Number.parseFloat(bars.style.getPropertyValue(name));

/**
 * With a pointer that hovers, the browser's own scrollbar is hidden and Patina draws its own,
 * hidden at rest and shown while the pointer is over the area; its thumb's length is the track's
 * share the viewport shows.
 */
export const Default: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const { viewport, bars } = partsOf(canvasElement);
    const view = canvasElement.ownerDocument.defaultView ?? window;
    await expect(getComputedStyle(viewport).scrollbarWidth).toBe('none');
    await expect(bars).not.toHaveAttribute('data-shown');
    await userEvent.hover(viewport);
    await waitFor(() => expect(bars).toHaveAttribute('data-shown'));
    const track =
      viewport.clientHeight - 2 * pixels(bars, '--scroll-bars-inset');
    await expect(pixels(bars, '--scroll-bars-thumb')).toBeCloseTo(
      (track * viewport.clientHeight) / viewport.scrollHeight,
      0,
    );
    await userEvent.unhover(viewport);
    await nextFrames(view);
    await expect(bars).not.toHaveAttribute('data-shown');
  },
};

/**
 * Scrolling shows the bars and moves the thumb in proportion; the wheel over the thumb scrolls
 * the area, not the page.
 */
export const FollowsTheScroll: Story = {
  play: async ({ canvasElement }) => {
    const { viewport, bars, thumb } = partsOf(canvasElement);
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const overflow = viewport.scrollHeight - viewport.clientHeight;
    viewport.scrollTop = overflow / 2;
    await waitFor(() => expect(bars).toHaveAttribute('data-shown'));
    await nextFrames(view);
    const track =
      viewport.clientHeight - 2 * pixels(bars, '--scroll-bars-inset');
    const room = track - pixels(bars, '--scroll-bars-thumb');
    await expect(pixels(bars, '--scroll-bars-offset')).toBeCloseTo(room / 2, 0);
    const before = viewport.scrollTop;
    const wheel = new WheelEvent('wheel', {
      deltaY: 40,
      bubbles: true,
      cancelable: true,
    });
    thumb.dispatchEvent(wheel);
    await expect(viewport.scrollTop).toBeCloseTo(before + 40, 0);
    // Cancelled, so the browser scrolls nothing else, the page included.
    await expect(wheel.defaultPrevented).toBe(true);
  },
};

/** Dragging the thumb scrolls the area in proportion, as far as the thumb travels. */
export const DragsTheThumb: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const { viewport, bars, thumb } = partsOf(canvasElement);
    await userEvent.hover(viewport);
    await waitFor(() => expect(bars).toHaveAttribute('data-shown'));
    const box = thumb.getBoundingClientRect();
    const at = (clientY: number) => ({
      bubbles: true,
      cancelable: true,
      button: 0,
      pointerId: 1,
      pointerType: 'mouse',
      isPrimary: true,
      clientX: box.left + box.width / 2,
      clientY,
    });
    const y = box.top + box.height / 2;
    const view = canvasElement.ownerDocument.defaultView ?? window;
    // React Aria's drag follows the pointer's own events on the window, as a real drag sends them.
    thumb.dispatchEvent(new PointerEvent('pointerdown', at(y)));
    view.dispatchEvent(new PointerEvent('pointermove', at(y + 20)));
    view.dispatchEvent(new PointerEvent('pointerup', at(y + 20)));
    const track =
      viewport.clientHeight - 2 * pixels(bars, '--scroll-bars-inset');
    const room = track - pixels(bars, '--scroll-bars-thumb');
    const overflow = viewport.scrollHeight - viewport.clientHeight;
    await expect(viewport.scrollTop).toBeCloseTo((20 * overflow) / room, 0);
  },
};

/** Pressing the thumb leaves the focus where it was. */
export const KeepsTheFocus: Story = {
  args: {
    children: (
      <>
        <Button>First</Button>
        <Lines />
      </>
    ),
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const { viewport, bars, thumb } = partsOf(canvasElement);
    const first = canvas.getByRole('button', { name: 'First' });
    await userEvent.click(first);
    await expect(first).toHaveFocus();
    await userEvent.hover(viewport);
    await waitFor(() => expect(bars).toHaveAttribute('data-shown'));
    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: thumb },
      { keys: '[/MouseLeft]' },
    ]);
    await expect(first).toHaveFocus();
    // A browser that sends the press's mousedown all the same finds it cancelled, so it moves no
    // focus (React Aria's drag cancels the pointerdown before it).
    const press = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
      button: 0,
    });
    thumb.dispatchEvent(press);
    await expect(press.defaultPrevented).toBe(true);
  },
};

/**
 * An area whose content holds nothing the keyboard can reach, given a name, is a region the
 * keyboard reaches, and the browser scrolls it by the arrow keys and Page Up and Down; with the
 * keyboard's focus in it, the bars show. Unnamed, it is a plain scroller.
 */
export const NamedForTheKeyboard: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const { bars } = partsOf(canvasElement);
    const region = canvas.getByRole('region', { name: 'Release notes' });
    await expect(within(region).getByText('Line 1')).toBeInTheDocument();
    await userEvent.tab();
    await expect(region).toHaveFocus();
    await waitFor(() => expect(bars).toHaveAttribute('data-shown'));
  },
};

/** A named area, and a button that focuses it from code, through its `ref`. */
const FocusedFromCode = () => {
  const area = useRef<HTMLDivElement>(null);
  return (
    <div className='flex flex-col gap-2'>
      <Button onPress={() => area.current?.focus({ preventScroll: true })}>
        Read the notes
      </Button>
      <ScrollArea ref={area} aria-label='Release notes' className='h-48 w-64'>
        <Lines />
      </ScrollArea>
    </div>
  );
};

/** Its `ref` is the element that scrolls: an app focuses a named area, or scrolls it, from code. */
export const FocusedByTheApp: Story = {
  render: () => <FocusedFromCode />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const { bars } = partsOf(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Read the notes' }),
    );
    const region = canvas.getByRole('region', { name: 'Release notes' });
    await expect(region).toHaveFocus();
    // The bars follow the same element.
    region.scrollTop = 100;
    await waitFor(() => expect(bars).toHaveAttribute('data-shown'));
  },
};
