'use client';

import {
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useState,
} from 'react';
import { mergeProps, useFocusRing, useHover } from 'react-aria';

import type { Painting } from './painting.js';
import type { Point, Size } from './raster.js';

/** How far an arrow key moves the brush, as a share of the brush's width. */
const KEY_STEP = 0.25;

/** The button a pen's eraser end presses, as the Pointer Events standard numbers it. */
const ERASER_BUTTON = 5;

const ARROWS: Readonly<Record<string, Point>> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

/** A place on the page. */
type Place = Readonly<{ clientX: number; clientY: number }>;

/** The places a pointer passed since its last event, where the browser gives them, and its place now. */
const placesOf = ({ nativeEvent }: PointerEvent): readonly Place[] => {
  // Not on a page without HTTPS, whatever the types say.
  const passed =
    'getCoalescedEvents' in nativeEvent ? nativeEvent.getCoalescedEvents() : [];
  return passed.length > 0 ? passed : [nativeEvent];
};

const clamp = (value: number, most: number) =>
  Math.min(Math.max(value, 0), most);

type BrushOptions = Readonly<{
  painting: Painting;
  /** The picture's box on the page. */
  box: RefObject<HTMLDivElement | null>;
  /** The brush's radius, in the picture's pixels. */
  radius: number;
  isErasing: boolean;
}>;

type Brush = Readonly<{
  /** Where to draw the brush's outline, in the picture's pixels, while it shows. */
  shownPlace: Point | undefined;
  /** For the element the brush is used in. */
  brushProps: HTMLAttributes<HTMLDivElement>;
}>;

/**
 * The brush: where it stands, and the pointer and the keys that move it. React Aria's `useMove`
 * gives how far a pointer moved, not where it is or the places it passed, and no press without a
 * move, so the brush follows the pointer's own events. One pointer draws at a time, captured, so a
 * stroke goes on outside the room and a second finger draws nothing. An arrow key moves the brush,
 * and draws while Shift is held, one stroke until it is let go; Space applies the brush once. The
 * brush keeps its place while it is not shown, so the keys go on from there.
 */
export const useBrush = ({
  painting,
  box,
  radius,
  isErasing,
}: BrushOptions): Brush => {
  const { size } = painting;
  const [place, setPlace] = useState<Point>();
  const { focusProps, isFocusVisible } = useFocusRing();
  const { hoverProps, isHovered } = useHover({});
  // The pointer that draws; `keys` while Shift and the arrows do.
  const [drawing, setDrawing] = useState<number | 'keys'>();

  const pointIn = ({ clientX, clientY }: Place, of: Size): Point => {
    const shown = box.current?.getBoundingClientRect();
    return shown === undefined
      ? { x: 0, y: 0 }
      : {
          x: ((clientX - shown.left) / shown.width) * of.width,
          y: ((clientY - shown.top) / shown.height) * of.height,
        };
  };

  const finish = (how: 'end' | 'cancel') => {
    setDrawing(undefined);
    painting[how]();
  };
  const endKeys = () => {
    if (drawing === 'keys') {
      finish('end');
    }
  };

  if (size === undefined) {
    return { shownPlace: undefined, brushProps: {} };
  }
  /** Where the brush stands for the keys: the picture's middle until it has stood anywhere. */
  const standing = place ?? { x: size.width / 2, y: size.height / 2 };

  const isShown = isHovered || isFocusVisible || drawing !== undefined;

  return {
    shownPlace: isShown ? standing : undefined,
    brushProps: mergeProps(focusProps, hoverProps, {
      onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
        const isEraser = event.button === ERASER_BUTTON;
        // With Control, a Mac opens the context menu, which can keep the button's release.
        if (
          drawing !== undefined ||
          event.ctrlKey ||
          (event.button !== 0 && !isEraser)
        ) {
          return;
        }
        event.currentTarget.setPointerCapture(event.pointerId);
        const point = pointIn(event, size);
        setDrawing(event.pointerId);
        setPlace(point);
        painting.begin(point, radius, isErasing || isEraser);
      },
      onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
        if (drawing !== undefined && drawing !== event.pointerId) {
          return;
        }
        // A release the page never heard of, such as one in a menu or another window.
        if (drawing !== undefined && event.buttons === 0) {
          finish('end');
        } else if (drawing !== undefined) {
          painting.extend(placesOf(event).map((each) => pointIn(each, size)));
        }
        setPlace(pointIn(event, size));
      },
      onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
        if (drawing === event.pointerId) {
          finish('end');
        }
      },
      onPointerCancel: (event: PointerEvent<HTMLDivElement>) => {
        if (drawing === event.pointerId) {
          finish('cancel');
        }
      },
      onLostPointerCapture: (event: PointerEvent<HTMLDivElement>) => {
        if (drawing === event.pointerId) {
          finish('end');
        }
      },
      onContextMenu: (event: MouseEvent<HTMLDivElement>) => {
        // A pen or a finger held still while it draws asks for no menu.
        if (drawing !== undefined) {
          event.preventDefault();
        }
      },
      onBlur: endKeys,
      onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
        if (typeof drawing === 'number') {
          return;
        }
        if (event.key === ' ') {
          event.preventDefault();
          if (!event.repeat && drawing === undefined) {
            setPlace(standing);
            painting.begin(standing, radius, isErasing);
            painting.end();
          }
          return;
        }
        const arrow = ARROWS[event.key];
        if (
          arrow === undefined ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey
        ) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        const step = Math.max(1, radius * 2 * KEY_STEP);
        const next = {
          x: clamp(standing.x + arrow.x * step, size.width),
          y: clamp(standing.y + arrow.y * step, size.height),
        };
        if (event.shiftKey) {
          if (drawing === undefined) {
            setDrawing('keys');
            painting.begin(standing, radius, isErasing);
          }
          painting.extend([next]);
        }
        setPlace(next);
      },
      onKeyUp: (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Shift') {
          endKeys();
        }
      },
    }),
  };
};
