'use client';

import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
} from 'react';
import { mergeProps, useMove } from 'react-aria';

import {
  isFromWithin,
  keepsItsPress,
  keyTargetOf,
  usesArrowKeys,
} from '../../internal/keytarget.js';
import { zoomedIn, zoomedOut } from './rules.js';

/** How far an arrow key pans, as a share of the room's width or height. */
const ARROW_PAN = 0.1;

/** How strongly the wheel zooms: the scale is multiplied by e to the wheel's delta times this. */
const WHEEL_ZOOM = 0.01;

/** Where a change of scale keeps its point: the pointer, or the room's middle, in room pixels. */
export type Anchor = Readonly<{ x: number; y: number }>;

type GestureOptions = Readonly<{
  room: RefObject<HTMLDivElement | null>;
  scale: number;
  fit: number;
  isZoomed: boolean;
  /** Whether every pan is this picture's own: a pinch, whose zoom is not, then pans nothing. */
  isMovedAlone: boolean;
  changeScale: (next: number, anchor?: Anchor) => void;
  /** Pans the picture alone, in pixels, and says whether it can. */
  moveAlone: (left: number, top: number) => boolean;
}>;

/**
 * The zoomable picture's gestures, as props to spread on the element around its room and its
 * controls (the keys and the pan), and listeners on the room itself (the pinch and the wheel):
 *
 * - **Panning**, while zoomed in, by React Aria's `useMove`: a drag with the mouse, a finger or a
 *   pen, in any direction, and the four arrow keys, a tenth of the room a press. `useMove` stops
 *   the keys from going on, so a carousel around the picture does not turn. A carousel starts its
 *   drag in the press's capture phase, before `useMove` sees the press, so the picture's own mark
 *   (`CAROUSEL_OWN_DRAG`, on the same element while zoomed in) is what keeps that drag from
 *   starting. Fitted, the element takes neither, and they turn the carousel.
 *   With Shift held, a picture that can be moved on its own (`viewKey`) moves alone, unless
 *   the key is on the controls, which are for every picture that shares the view.
 * - **Zooming by keys**: `+` (or `=`) and `-` a step, `0` to fit, `1` to the actual size.
 * - **An element that keeps its keys or its press**, such as a text field the app draws on the
 *   picture, keeps them. The picture takes neither its zoom keys nor its arrows from an element
 *   that uses the arrows itself (`usesArrowKeys`: text entry, a native choice, editable text, a
 *   player). A press on an element whose press is its own (`keepsItsPress`: an input, a select, a
 *   text area, or editable text) starts no pan, which would cancel the press's default, so a field
 *   could take no focus and select no text.
 * - **Something opened from the picture or its controls**, such as a menu or a dialog, is inside
 *   them for React and elsewhere on the page: its keys and presses are its own.
 * - **The pinch**: two fingers, by their distance, at their middle. React Aria has no pinch, so it
 *   follows the touch pointers itself, in listeners outside React (on the room for a finger's
 *   press, which `useMove` stopping a press does not reach, and on the window for its moves and
 *   its lifting, so one lifted outside the room is still forgotten).
 * - **The wheel with Control or Command held**, which is also what a trackpad's pinch gives, at the
 *   pointer, on a listener that is not passive, as React's are, so the page does not zoom.
 *
 * The pan relies on `useMove`'s implementation, not its documented API, which documents
 * `moveProps` only as props to spread (react-aria 3.54.0): it takes the arrows in `onKeyDown`,
 * where it prevents and stops them, and the press in `onPointerDown`, where it prevents and stops
 * it, and the props below wrap those two handlers by name. Check it on every React Aria upgrade:
 * `InACarousel` fails if the arrows go on to the carousel, and `KeysInADrawnField` if the arrows or
 * the press are taken in another handler.
 */
export const useRoomGestures = ({
  room,
  scale,
  fit,
  isZoomed,
  isMovedAlone,
  changeScale,
  moveAlone,
}: GestureOptions) => {
  // Facts of the gesture under way, which nothing renders: whether two fingers pinch, and whether
  // the last key came from the controls, which stand for every picture that shares the view.
  const isPinching = useRef(false);
  const isOnControls = useRef(false);
  const { moveProps } = useMove({
    onMove: (event) => {
      const element = room.current;
      if (!element || (isPinching.current && isMovedAlone)) {
        return;
      }
      const [left, top] =
        event.pointerType === 'keyboard'
          ? [
              event.deltaX * ARROW_PAN * element.clientWidth,
              event.deltaY * ARROW_PAN * element.clientHeight,
            ]
          : [-event.deltaX, -event.deltaY];
      const isAlone =
        event.shiftKey &&
        !(event.pointerType === 'keyboard' && isOnControls.current);
      if (!isAlone || !moveAlone(left, top)) {
        element.scrollBy({ left, top });
      }
    },
  });

  const keyProps = {
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      const next = {
        '+': zoomedIn(scale, fit),
        '=': zoomedIn(scale, fit),
        '-': zoomedOut(scale, fit),
        '0': fit,
        '1': 1,
      }[event.key];
      if (next !== undefined) {
        event.preventDefault();
        changeScale(next);
      }
    },
  };

  // The wheel's and the pinch's listeners are added once; these read the latest scale and handler.
  const currentScale = useEffectEvent(() => scale);
  const zoomTo = useEffectEvent((next: number, anchor: Anchor) =>
    changeScale(next, anchor),
  );
  useEffect(() => {
    const element = room.current;
    if (!element) {
      return;
    }
    // The touch pointers on the room, and the pinch's start, kept by these listeners alone.
    const touches = new Map<number, Anchor>();
    let pinch: { distance: number; scale: number } | null = null;
    const pointIn = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const distance = () => {
      const [a, b] = [...touches.values()];
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        return;
      }
      touches.set(event.pointerId, pointIn(event));
      if (touches.size === 2) {
        pinch = { distance: distance(), scale: currentScale() };
        isPinching.current = true;
      }
    };
    const onMove = (event: PointerEvent) => {
      if (!touches.has(event.pointerId)) {
        return;
      }
      touches.set(event.pointerId, pointIn(event));
      const [a, b] = [...touches.values()];
      if (pinch !== null && a && b && pinch.distance > 0) {
        zoomTo((pinch.scale * distance()) / pinch.distance, {
          x: (a.x + b.x) / 2,
          y: (a.y + b.y) / 2,
        });
      }
    };
    const onUp = (event: PointerEvent) => {
      if (touches.delete(event.pointerId)) {
        pinch = null;
        isPinching.current = false;
      }
    };
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) {
        return;
      }
      event.preventDefault();
      const box = element.getBoundingClientRect();
      zoomTo(currentScale() * Math.exp(-event.deltaY * WHEEL_ZOOM), {
        x: event.clientX - box.left,
        y: event.clientY - box.top,
      });
    };
    // A finger is followed wherever it moves and is lifted, as React Aria's `useMove` follows a
    // pointer, so one lifted outside the room is still forgotten.
    const view = element.ownerDocument.defaultView ?? window;
    element.addEventListener('pointerdown', onDown);
    view.addEventListener('pointermove', onMove);
    view.addEventListener('pointerup', onUp);
    view.addEventListener('pointercancel', onUp);
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      element.removeEventListener('pointerdown', onDown);
      view.removeEventListener('pointermove', onMove);
      view.removeEventListener('pointerup', onUp);
      view.removeEventListener('pointercancel', onUp);
      element.removeEventListener('wheel', onWheel);
    };
  }, [room]);

  // Fitted, the picture takes only its zoom keys; the press is left alone, to a carousel around it.
  if (!isZoomed) {
    return {
      onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
        if (isFromWithin(event) && !keepsItsKeys(event.target)) {
          keyProps.onKeyDown(event);
        }
      },
    };
  }
  const zoomed = mergeProps(moveProps, keyProps);
  return {
    ...zoomed,
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
      if (isFromWithin(event) && !keepsItsKeys(event.target)) {
        isOnControls.current = !(
          event.target instanceof Node && room.current?.contains(event.target)
        );
        zoomed.onKeyDown(event);
      }
    },
    onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => {
      if (isFromWithin(event) && !keepsItsPressOf(event.target)) {
        zoomed.onPointerDown?.(event);
      }
    },
  };
};

/** Whether a key comes from an element that keeps its keys for itself. */
const keepsItsKeys = (target: EventTarget) => {
  const keyTarget = keyTargetOf(target);
  return keyTarget !== null && usesArrowKeys(keyTarget);
};

/** Whether a press is on an element whose press is its own. */
const keepsItsPressOf = (target: EventTarget) => {
  const keyTarget = keyTargetOf(target);
  return keyTarget !== null && keepsItsPress(keyTarget);
};
