import { useLayoutEffect, useReducer, useRef, useState } from 'react';

import type { ZoomablePictureView } from './component.js';
import type { Anchor } from './gestures.js';
import {
  anchoredScroll,
  centerAt,
  centeredOffset,
  clampScale,
  isFitted,
  scrollFor,
} from './rules.js';

/** Two scroll positions this close are one: the browser keeps whole pixels, or a device's. */
const SAME_SCROLL = 1;

/**
 * Where a pan left the room: its scroll, for the picture's shown size and the room's own size.
 */
type Pan = Readonly<{
  left: number;
  top: number;
  width: number;
  height: number;
  roomWidth: number;
  roomHeight: number;
}>;

type ViewOptions = Readonly<{
  /** The room's measured size, which the view is drawn again for when it changes. */
  roomWidth: number;
  roomHeight: number;
  src: string;
  width: number;
  height: number;
  fit: number;
  isCurrent: boolean;
  view: ZoomablePictureView | null | undefined;
  onViewChange: ((view: ZoomablePictureView | null) => void) | undefined;
}>;

/**
 * The zoomable picture's view, private to the family: its scale and the point of the picture at the
 * room's middle. It is the app's while the app gives one (`view`, `null` while it fits); otherwise
 * it is the picture's own, fitted at first and fitted again for a new picture or one turned away
 * from. A change a person makes, a zoom (`changeScale`) or a pan (which the room's scroll reports),
 * is a new view, given to `onViewChange`; the room is then scrolled to the view, and kept there as
 * the room is resized, so a view the app holds is what is shown, whoever moved it, and a pan the
 * app does not take is undone, as a controlled field's typing is. It holds the room's ref, since it
 * sets the room's scroll.
 */
export const usePictureView = ({
  roomWidth,
  roomHeight,
  src,
  width,
  height,
  fit,
  isCurrent,
  view,
  onViewChange,
}: ViewOptions) => {
  const room = useRef<HTMLDivElement>(null);
  const [own, setOwn] =
    useState<Readonly<{ src: string; view: ZoomablePictureView }>>();
  // How many pans the room has reported: each is followed by a render that scrolls the room to
  // the view, which, while the app holds it, may not be the pan.
  const [pans, countPan] = useReducer((count: number) => count + 1, 0);
  // Where the room's last pan left it, read and written outside render, until anything else is
  // drawn: the room is there, or has gone on from it, since a person's scroll runs ahead of
  // React, which draws the pan a frame or more later. A view that puts the room there does not
  // move it back.
  const panned = useRef<Pan>(undefined);
  const isControlled = view !== undefined;
  // The picture's own view is the picture's while it is shown: one made for another picture, or
  // for this one before it was turned away from, is dropped, so a picture shown again starts
  // fitted, as one shown first.
  if (own !== undefined && (own.src !== src || !isCurrent)) {
    setOwn(undefined);
  }
  const shown = isControlled ? view : own?.src === src ? own.view : null;
  const scale = shown === null ? fit : clampScale(shown.scale, fit);
  const isZoomed = !isFitted(scale, fit);

  const changeView = (next: ZoomablePictureView | null) => {
    if (!isControlled) {
      setOwn(next === null ? undefined : { src, view: next });
    }
    onViewChange?.(next);
  };

  /**
   * Zooms to `next`, kept between the fitted scale and the largest, keeping the point of the
   * picture at `anchor` (the pointer, or the room's middle) where it is.
   */
  const changeScale = (next: number, anchor?: Anchor) => {
    const element = room.current;
    const clamped = clampScale(next, fit);
    // A picture that shows fitted takes no step out, by its controls, its keys or the wheel alike,
    // though a view the app holds may be zoomed in for another picture with a smaller fit.
    if (isFitted(clamped, fit)) {
      if (isZoomed) {
        changeView(null);
      }
      return;
    }
    if (!element || (shown !== null && clamped === scale)) {
      return;
    }
    const axis = (
      scroll: number,
      roomLength: number,
      length: number,
      at = roomLength / 2,
    ) =>
      centerAt(
        anchoredScroll({
          scroll,
          anchor: at,
          offsetBefore: centeredOffset(roomLength, length * scale),
          offsetAfter: centeredOffset(roomLength, length * clamped),
          scaleBefore: scale,
          scaleAfter: clamped,
        }),
        roomLength,
        length * clamped,
      );
    changeView({
      scale: clamped,
      center: {
        x: axis(element.scrollLeft, element.clientWidth, width, anchor?.x),
        y: axis(element.scrollTop, element.clientHeight, height, anchor?.y),
      },
    });
  };

  /**
   * The room's scroll, as a pan when it moved away from the view: a drag, an arrow key, the wheel
   * or a scroll bar. The room's move to the view is no pan, so a picture following another's view
   * reports nothing back.
   */
  const onScroll = () => {
    const element = room.current;
    // A fitted picture has no pan: it is whole in its room.
    if (!element || shown === null || !isZoomed) {
      return;
    }
    const roomX = element.clientWidth;
    const roomY = element.clientHeight;
    if (
      Math.abs(
        element.scrollLeft - scrollFor(shown.center.x, roomX, width * scale),
      ) <= SAME_SCROLL &&
      Math.abs(
        element.scrollTop - scrollFor(shown.center.y, roomY, height * scale),
      ) <= SAME_SCROLL
    ) {
      return;
    }
    const next = {
      scale,
      center: {
        x: centerAt(element.scrollLeft, roomX, width * scale),
        y: centerAt(element.scrollTop, roomY, height * scale),
      },
    };
    panned.current = {
      left: element.scrollLeft,
      top: element.scrollTop,
      width: width * scale,
      height: height * scale,
      roomWidth: roomX,
      roomHeight: roomY,
    };
    changeView(next);
    countPan();
  };

  // After the view, the scale, or the room's size changes, and after every pan, before the
  // browser paints: the room scrolls to the view, unless it is where the room's own pan left it.
  // It is the DOM's scroll, which React does not render.
  const centerX = shown?.center.x;
  const centerY = shown?.center.y;
  useLayoutEffect(() => {
    const element = room.current;
    const pan = panned.current;
    // The last pan is over once anything else is drawn, the fitted view included, so a later view
    // that would put the room where that pan did is drawn.
    panned.current = undefined;
    if (!element || centerX === undefined || centerY === undefined) {
      return;
    }
    const lengthX = width * scale;
    const lengthY = height * scale;
    const roomX = element.clientWidth;
    const roomY = element.clientHeight;
    const left = scrollFor(centerX, roomX, lengthX);
    const top = scrollFor(centerY, roomY, lengthY);
    if (
      pan !== undefined &&
      pan.width === lengthX &&
      pan.height === lengthY &&
      pan.roomWidth === roomX &&
      pan.roomHeight === roomY &&
      Math.abs(pan.left - left) <= SAME_SCROLL &&
      Math.abs(pan.top - top) <= SAME_SCROLL
    ) {
      panned.current = pan;
      return;
    }
    if (Math.abs(element.scrollLeft - left) > SAME_SCROLL) {
      element.scrollLeft = left;
    }
    if (Math.abs(element.scrollTop - top) > SAME_SCROLL) {
      element.scrollTop = top;
    }
  }, [centerX, centerY, scale, width, height, roomWidth, roomHeight, pans]);

  return {
    room,
    scale,
    isZoomed,
    /** The scale the view holds, before it is kept to a room's fit: none while there is no view. */
    chosen: shown?.scale,
    changeScale,
    onScroll,
  };
};
