'use client';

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
  zoomedCenter,
} from './rules.js';

/** A picture that was not moved on its own. */
const NO_OFFSET = { x: 0, y: 0 };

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
  /** What the view holds this picture's own offset by; none for one that is not moved alone. */
  viewKey: string | undefined;
  /** Whether every pan of this picture is its own, and not the view's. */
  isMovedAlone: boolean;
  onViewChange: ((view: ZoomablePictureView | null) => void) | undefined;
}>;

/**
 * The zoomable picture's view, private to the family: its scale and the point of the picture at the
 * room's middle. It is the app's while the app gives one (`view`, `null` while it fits); otherwise
 * it is the picture's own, fitted at first and fitted again for a new picture or one turned away
 * from. A change a person makes, a zoom (`changeScale`) or a pan (which the room's scroll reports),
 * is a new view, given to `onViewChange`; the room is then scrolled to the view, and kept there as
 * the room is resized, so a view the app holds is what is shown, whoever moved it, and a pan the
 * app does not take is undone, as a controlled field's typing is. A picture with a `viewKey` can be
 * moved on its own: the pan is then its offset from the view's center, which the view holds, and it
 * shows the two together. It holds the room's ref, since it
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
  viewKey,
  isMovedAlone,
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
  const offset =
    (viewKey === undefined ? undefined : shown?.offsets?.[viewKey]) ??
    NO_OFFSET;
  // The point this picture shows at its room's middle, or as near it as it reaches.
  const ownCenter = shown && {
    x: shown.center.x + offset.x,
    y: shown.center.y + offset.y,
  };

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
    if (shown?.offsets !== undefined) {
      const zoomed = (side: 'x' | 'y', roomLength: number, length: number) =>
        zoomedCenter({
          center: shown.center[side],
          offset: offset[side],
          anchor: anchor?.[side],
          room: roomLength,
          lengthBefore: length * scale,
          lengthAfter: length * clamped,
        });
      changeView({
        ...shown,
        scale: clamped,
        center: {
          x: zoomed('x', element.clientWidth, width),
          y: zoomed('y', element.clientHeight, height),
        },
      });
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
   * reports nothing back. `isAlone` makes it this picture's own offset, and not the view's center.
   */
  const reportPan = (isAlone: boolean) => {
    const element = room.current;
    // A fitted picture has no pan: it is whole in its room.
    if (!element || shown === null || ownCenter === null || !isZoomed) {
      return;
    }
    const roomX = element.clientWidth;
    const roomY = element.clientHeight;
    // Where the room stands for the view as it is drawn.
    const left = scrollFor(ownCenter.x, roomX, width * scale);
    const top = scrollFor(ownCenter.y, roomY, height * scale);
    const isStillX = Math.abs(element.scrollLeft - left) <= SAME_SCROLL;
    const isStillY = Math.abs(element.scrollTop - top) <= SAME_SCROLL;
    // A pan reported and not drawn yet, then taken back, is a pan too.
    const pan = panned.current;
    const isReported =
      pan === undefined ||
      (pan.left === element.scrollLeft && pan.top === element.scrollTop);
    if (isStillX && isStillY && isReported) {
      return;
    }
    const at = {
      x: centerAt(element.scrollLeft, roomX, width * scale),
      y: centerAt(element.scrollTop, roomY, height * scale),
    };
    let next: ZoomablePictureView;
    if (viewKey === undefined && shown.offsets === undefined) {
      next = { scale, center: at };
    } else {
      // Among pictures with offsets, one at its edge shows another point than it was to show. Where
      // it did not move, it keeps that point, or its offset would take the difference.
      const point = {
        x: isStillX ? ownCenter.x : at.x,
        y: isStillY ? ownCenter.y : at.y,
      };
      if (isAlone && viewKey !== undefined) {
        next = {
          ...shown,
          scale,
          offsets: {
            ...shown.offsets,
            [viewKey]: {
              x: point.x - shown.center.x,
              y: point.y - shown.center.y,
            },
          },
        };
      } else {
        // The others move by as much as this one did. One at its edge goes back there, until the
        // others are where it is in line with them, rather than have them jump to it.
        const moved = (still: boolean, to: number, from: number) =>
          still ? 0 : to - from;
        const center = {
          x:
            shown.center.x +
            moved(isStillX, at.x, centerAt(left, roomX, width * scale)),
          y:
            shown.center.y +
            moved(isStillY, at.y, centerAt(top, roomY, height * scale)),
        };
        next = { ...shown, scale, center };
        // Here, before the browser paints, and not in the render after it, so it does not shake.
        const backX = scrollFor(center.x + offset.x, roomX, width * scale);
        const backY = scrollFor(center.y + offset.y, roomY, height * scale);
        if (Math.abs(element.scrollLeft - backX) > SAME_SCROLL) {
          element.scrollLeft = backX;
        }
        if (Math.abs(element.scrollTop - backY) > SAME_SCROLL) {
          element.scrollTop = backY;
        }
      }
    }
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

  const onScroll = () => {
    const element = room.current;
    const pan = panned.current;
    // A pan `moveAlone` has reported, whose scroll the browser says after it, is not another.
    if (
      element &&
      pan !== undefined &&
      pan.left === element.scrollLeft &&
      pan.top === element.scrollTop
    ) {
      return;
    }
    reportPan(isMovedAlone);
  };

  /**
   * Pans this picture alone by so many pixels, or does nothing and says so for one that cannot be.
   * It is reported here, not from the room's scroll, which does not know what moved it.
   */
  const moveAlone = (left: number, top: number): boolean => {
    if (viewKey === undefined) {
      return false;
    }
    room.current?.scrollBy({ left, top });
    reportPan(true);
    return true;
  };

  // After the view, the scale, or the room's size changes, and after every pan, before the
  // browser paints: the room scrolls to the view, unless it is where the room's own pan left it.
  // It is the DOM's scroll, which React does not render.
  const centerX = ownCenter?.x;
  const centerY = ownCenter?.y;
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
    moveAlone,
  };
};
