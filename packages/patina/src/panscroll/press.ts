import { PAN_DRAG_HANDLE } from './pan.js';

/**
 * How long a mouse press held still on an item that can be dragged takes to pick it up: React
 * Aria's long press, as a touch's long press picks an item up.
 */
export const HOLD_MS = 500;

/** The press a pan or a drag starts from. */
export type Press = {
  /** The mouse's, which pans; a touch, a pen and a trackpad scroll natively. */
  isMouse: boolean;
  /** On the drag handle of an item that can be dragged, which picks the item up at once. */
  isOnHandle: boolean;
  /** Held still on an item that can be dragged for `HOLD_MS`, which picked the item up. */
  isHeld: boolean;
};

/** No press yet. */
export const NO_PRESS: Press = {
  isMouse: false,
  isOnHandle: false,
  isHeld: false,
};

/** The item a press is on, when its collection made it draggable (`draggable="true"`). */
export const draggableItemOf = (target: EventTarget) =>
  target instanceof Element ? target.closest('[draggable="true"]') : null;

/**
 * Whether a press is on the drag handle of an item that can be dragged. A handle whose item cannot
 * be dragged, such as a disabled tile's, starts no drag, so a press there pans like any other.
 */
export const isOnDragHandle = (target: EventTarget) => {
  const handle =
    target instanceof Element ? target.closest(`[${PAN_DRAG_HANDLE}]`) : null;
  return handle !== null && draggableItemOf(handle) !== null;
};

/** Whether a press pans: the mouse's, unless it picked an item up. */
export const pans = (press: Press) =>
  press.isMouse && !press.isOnHandle && !press.isHeld;

/**
 * Whether a drag that starts in the pan goes ahead. The browser's own drag of a picture or a link
 * never does, since it would cancel the pan. An item its collection made draggable (such as a
 * reorderable tile) is picked up by a touch's or a pen's long press anywhere on it, and by the
 * mouse from its drag handle at once or, held still for `HOLD_MS`, from anywhere on it: a mouse
 * drag that moves before then is a pan.
 */
export const allowsDrag = (target: EventTarget, press: Press) =>
  target instanceof Element &&
  target.getAttribute('draggable') === 'true' &&
  !pans(press);
