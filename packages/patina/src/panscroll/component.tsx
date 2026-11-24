import {
  animate,
  type AnimationPlaybackControls,
  motion,
  useReducedMotion,
} from 'motion/react';
import { type ReactNode, type RefObject, useEffect, useRef } from 'react';

import { scrollGlide } from './glide.js';
import { PAN_HELD, PAN_MOVING, PAN_OVERSCROLL } from './pan.js';
import {
  allowsDrag,
  draggableItemOf,
  HOLD_MS,
  isOnDragHandle,
  NO_PRESS,
  pans,
  type Press,
} from './press.js';
import { panScrollStyles } from './styles.js';

/** How far a glide carries, in seconds of the release speed; unhindered, it lasts twice that. */
const GLIDE_REACH_S = 0.8;

/**
 * The spring that brings the items back after a glide runs past an end: underdamped, so they
 * overshoot a little on the way back and settle.
 */
const REBOUND = { type: 'spring', stiffness: 200, damping: 22 } as const;

/** A mouse press held still on an item: the timer that picks the item up, and the item it did. */
type Hold = { timer?: number; item?: Element };

/** Ends a hold: its timer stops, and the item it picked up no longer shows it. */
const endHold = (hold: Hold) => {
  window.clearTimeout(hold.timer);
  hold.item?.removeAttribute(PAN_HELD);
  hold.timer = undefined;
  hold.item = undefined;
};

export type PanScrollProps = {
  /**
   * The element whose horizontal scroll position the mouse drags, such as a `MediaStrip`'s grid. A
   * collection there selects on press up (`shouldSelectOnPressUp`, as `MediaStrip` does), so the
   * pointer down that starts a pan never selects; its classes include `panScrollTargetStyles`.
   */
  target: RefObject<HTMLElement | null>;
  /** What the drag starts on: the scroller, or anything around it. */
  children: ReactNode;
  /** Layout only. */
  className?: string;
};

/**
 * Lets the mouse scroll `target` sideways by dragging anywhere in `children`, as touch and a
 * trackpad already scroll it, such as a `MediaStrip` laid out horizontally. The pan starts only
 * past a few pixels, so a click stays a click; the target selects on press up, which a pan never
 * reaches, so a drag never changes the selection. The browser's own drag of an image or a link is
 * cancelled here, and text here is not selected by a drag, since a mouse drag here is a pan.
 *
 * In a collection whose items are dragged, such as a reorderable `MediaStrip`, the mouse picks an
 * item up from its drag handle (`PAN_DRAG_HANDLE`) at once, or from anywhere on it once the press
 * has held still for half a second, when the item shows it (`PAN_HELD`); a mouse drag that moves
 * before then pans. An item that cannot be dragged, such as a disabled one, pans whenever the
 * press moves, from its handle too. A held press let go without moving is a click. A touch's or a
 * pen's long press picks an item up anywhere, as it does without the pan.
 *
 * Let go while moving and the scroll glides on, slowing evenly to a stop, left to right or right
 * to left (`scrollGlide`); a glide that reaches an end while still moving carries the items past it
 * and springs them back, through `PAN_OVERSCROLL` on the target, which the target applies to its
 * items as a horizontal shift. With reduced motion a release stops where it is. While anything
 * moves the target carries `PAN_MOVING`, so its items ignore the pointer passing over them. A
 * press, a key, or the wheel stops a glide or a rebound, so a click never lands on a moving item
 * and the keyboard's scrolling to the focused item is never overwritten. Only the mouse pans:
 * touch and a trackpad already scroll natively.
 */
export const PanScroll = ({ target, children, className }: PanScrollProps) => {
  const reduceMotion = useReducedMotion();
  const motionRef = useRef<AnimationPlaybackControls | null>(null);
  // Where the drag started: the scroll position plus the pointer's offset then. Each move sets the
  // position from it, so the rounding of each write to device pixels never accumulates.
  const anchor = useRef(0);
  // The last press: a mouse press pans, unless it picked an item up (`press.ts`).
  const press = useRef<Press>(NO_PRESS);
  const hold = useRef<Hold>({});
  const settle = (element: HTMLElement) => {
    element.style.removeProperty(PAN_OVERSCROLL);
    element.removeAttribute(PAN_MOVING);
  };
  const stop = () => {
    motionRef.current?.stop();
    motionRef.current = null;
    if (target.current) {
      settle(target.current);
    }
  };
  // A glide still running when the scroller goes away is stopped with it.
  useEffect(() => () => motionRef.current?.stop(), []);
  // A hold ends with its press, wherever the pointer is let go; when the item's drag starts, which
  // takes the pointer from the page; and when the press opens the context menu (Control and the
  // button on a Mac), after which the page may never hear its release.
  useEffect(() => {
    const end = () => {
      endHold(hold.current);
    };
    const events = [
      'pointerup',
      'pointercancel',
      'dragend',
      'contextmenu',
    ] as const;
    for (const type of events) {
      window.addEventListener(type, end);
    }
    return () => {
      for (const type of events) {
        window.removeEventListener(type, end);
      }
      end();
    };
  }, []);

  /** Springs the items back from past an end they reached at `velocity` (pixels per second of `scrollLeft`). */
  const rebound = (element: HTMLElement, velocity: number) => {
    motionRef.current = animate(0, 0, {
      ...REBOUND,
      velocity,
      // The items shift against the scroll: a scroll that was moving right shifts them left.
      onUpdate: (offset) =>
        element.style.setProperty(PAN_OVERSCROLL, `${-offset}px`),
      onComplete: () => settle(element),
    });
  };

  return (
    <motion.div
      className={panScrollStyles({ className })}
      onPointerDownCapture={(event) => {
        stop();
        endHold(hold.current);
        press.current = {
          isMouse: event.pointerType === 'mouse',
          isOnHandle: isOnDragHandle(event.target),
          isHeld: false,
        };
        const item = draggableItemOf(event.target);
        // A mouse press on an item, off its handle, picks the item up if it holds still: if it
        // moves first, the pan has started by then and keeps the press.
        if (pans(press.current) && event.button === 0 && item) {
          hold.current.timer = window.setTimeout(() => {
            if (target.current?.hasAttribute(PAN_MOVING)) {
              return;
            }
            press.current = { ...press.current, isHeld: true };
            item.setAttribute(PAN_HELD, '');
            hold.current.item = item;
          }, HOLD_MS);
        }
      }}
      onWheel={stop}
      onKeyDownCapture={stop}
      // React Aria starts no drag of its own whose start is cancelled, so this decides every drag.
      onDragStartCapture={(event) => {
        if (!allowsDrag(event.target, press.current)) {
          event.preventDefault();
          return;
        }
        // The item's drag has its own look; the hold's mark goes as it starts, in every browser.
        endHold(hold.current);
      }}
      onPanStart={(_event, info) => {
        const element = target.current;
        if (!pans(press.current) || !element) {
          return;
        }
        anchor.current = element.scrollLeft + info.offset.x;
        element.setAttribute(PAN_MOVING, '');
      }}
      onPan={(_event, info) => {
        if (pans(press.current)) {
          target.current?.scrollTo({ left: anchor.current - info.offset.x });
        }
      }}
      onPanEnd={(_event, info) => {
        const element = target.current;
        if (!pans(press.current) || !element) {
          return;
        }
        const glide = reduceMotion
          ? undefined
          : scrollGlide({
              scrollLeft: element.scrollLeft,
              maxScroll: element.scrollWidth - element.clientWidth,
              velocity: -info.velocity.x,
              isRightToLeft: getComputedStyle(element).direction === 'rtl',
              reach: GLIDE_REACH_S,
              resolution: 1 / window.devicePixelRatio,
            });
        if (!glide) {
          settle(element);
          return;
        }
        const done = () => {
          if (glide.arrival === 0) {
            settle(element);
          } else {
            rebound(element, glide.arrival);
          }
        };
        if (glide.duration === 0) {
          done();
          return;
        }
        motionRef.current = animate(0, glide.duration, {
          duration: glide.duration,
          ease: 'linear',
          onUpdate: (t) => element.scrollTo({ left: glide.at(t) }),
          onComplete: done,
        });
      }}
    >
      {children}
    </motion.div>
  );
};
