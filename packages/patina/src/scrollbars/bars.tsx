'use client';

import { type MouseEvent, useEffect, useRef } from 'react';
import { mergeProps, useFocusVisible, useHover, useMove } from 'react-aria';

import type { Layer } from '../internal/layer.js';
import { scrollBarsStyles } from './styles.js';

/**
 * The track's inset from the scroller's top and bottom, in pixels, so a rounded corner never cuts
 * the thumb.
 */
const TRACK_INSET_PX = 4;
/** The shortest thumb, in pixels, where the track is long enough. */
const MIN_THUMB_PX = 24;
/** How long after the last scroll event the scrolling counts as stopped, in milliseconds. */
const SCROLL_END_MS = 150;
/** A line of a wheel that scrolls by lines (`deltaMode` 1), in pixels. */
const WHEEL_LINE_PX = 16;

export type ScrollBarsProps = {
  /**
   * The element that scrolls, which has the `scrollbar-drawn` utility; none while it is not
   * mounted. The bars stand beside it, inside the positioned element they share, and follow it as
   * it mounts, unmounts and resizes.
   */
  scroller: HTMLElement | null;
  /** The layer the scroller stands on, whose muted text color draws the thumb. */
  layer?: Layer;
};

/** Why the bars show: any of these, while the scroller overflows. */
type Reasons = {
  overflowing: boolean;
  hovered: boolean;
  thumbHovered: boolean;
  scrolling: boolean;
  dragging: boolean;
  focused: boolean;
  focusVisible: boolean;
};

/** Writes whether the bars show, and whether the thumb is dragged, onto the bars' root. */
const show = (root: HTMLElement | null, r: Reasons) => {
  if (root === null) {
    return;
  }
  root.toggleAttribute(
    'data-shown',
    r.overflowing &&
      (r.hovered ||
        r.thumbHovered ||
        r.scrolling ||
        r.dragging ||
        (r.focused && r.focusVisible)),
  );
  root.toggleAttribute('data-dragging', r.dragging);
};

/**
 * A thin scrollbar Patina draws over a small scroll area, in place of the browser's (a sidebar's
 * items, a popover's list; never a page's main area or a long feed). The scroller keeps its own
 * scrolling, so the wheel, touch, the keyboard, `scrollIntoView` and React Aria's keeping a
 * focused item in view work as before; only the drawing changes. The bars show while the pointer
 * is over the scroller or the thumb, while it scrolls, while the thumb is dragged, and while the
 * keyboard's focus is inside it, and hide 600 ms after.
 *
 * The thumb is for the pointer alone, as a browser's scrollbar is: hidden from assistive
 * technology (`aria-hidden`) and never focused; its keyboard equivalent is the scroller's own
 * scrolling. Pressing it never moves the focus, so an open `ComboBox` stays open and a list's
 * focused option keeps the focus. Dragging it scrolls in proportion; the wheel over it scrolls the
 * scroller, not the page. React Aria Components has no scrollbar, so the thumb is built on React
 * Aria's own primitives, `useMove` and `useHover` and its focus-visible state: React Aria first,
 * as the owner confirmed a control it does not offer needs no exception.
 *
 * Effects, because the bars follow an element outside React's state (the scroller: its scroll
 * position, its size, its children) and write their place and their reasons to show onto their
 * own element directly, so a scroll never renders the collection that holds them.
 */
export const ScrollBars = ({ scroller, layer }: ScrollBarsProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const reasons = useRef<Reasons>({
    overflowing: false,
    hovered: false,
    thumbHovered: false,
    scrolling: false,
    dragging: false,
    focused: false,
    focusVisible: false,
  });
  // How far the scroller moves for a pixel of the thumb, which the measure keeps.
  const ratio = useRef(0);
  const drag = useRef({ start: 0, travel: 0 });
  const { isFocusVisible } = useFocusVisible();

  useEffect(() => {
    reasons.current.focusVisible = isFocusVisible;
    show(rootRef.current, reasons.current);
  }, [isFocusVisible]);

  useEffect(() => {
    const root = rootRef.current;
    if (scroller === null || root === null) {
      return;
    }
    const r = reasons.current;
    let frame = 0;
    let scrollEnd = 0;
    const measure = () => {
      frame = 0;
      const overflow = scroller.scrollHeight - scroller.clientHeight;
      const track = scroller.clientHeight - 2 * TRACK_INSET_PX;
      r.overflowing = overflow >= 1 && track > 0;
      const length = Math.min(
        Math.max(
          Math.min(MIN_THUMB_PX, track),
          (track * scroller.clientHeight) / scroller.scrollHeight,
        ),
        track,
      );
      const room = Math.max(track - length, 0);
      const offset =
        overflow > 0
          ? Math.min(Math.max((scroller.scrollTop / overflow) * room, 0), room)
          : 0;
      ratio.current = room > 0 ? overflow / room : 0;
      const place: Record<string, number> = {
        '--scroll-bars-inset': TRACK_INSET_PX,
        '--scroll-bars-top': scroller.offsetTop,
        '--scroll-bars-left': scroller.offsetLeft,
        '--scroll-bars-width': scroller.offsetWidth,
        '--scroll-bars-height': scroller.offsetHeight,
        '--scroll-bars-thumb': length,
        '--scroll-bars-offset': offset,
      };
      for (const [name, value] of Object.entries(place)) {
        root.style.setProperty(name, `${String(value)}px`);
      }
      show(rootRef.current, reasons.current);
    };
    const remeasure = () => {
      if (frame === 0) {
        frame = requestAnimationFrame(measure);
      }
    };
    const onScroll = () => {
      r.scrolling = true;
      show(rootRef.current, reasons.current);
      window.clearTimeout(scrollEnd);
      scrollEnd = window.setTimeout(() => {
        r.scrolling = false;
        show(rootRef.current, reasons.current);
      }, SCROLL_END_MS);
      remeasure();
    };
    // A touch scrolls with the browser's own overlay; only a pointer that hovers shows the bars.
    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        r.hovered = true;
        // Measured afresh each time they show, for a scroller that moved without resizing.
        remeasure();
        show(rootRef.current, reasons.current);
      }
    };
    const onPointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        r.hovered = false;
        show(rootRef.current, reasons.current);
      }
    };
    const onFocusIn = () => {
      r.focused = true;
      remeasure();
      show(rootRef.current, reasons.current);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (
        !(event.relatedTarget instanceof Node) ||
        !scroller.contains(event.relatedTarget)
      ) {
        r.focused = false;
        show(rootRef.current, reasons.current);
      }
    };
    const resizes = new ResizeObserver(remeasure);
    resizes.observe(scroller);
    for (const child of scroller.children) {
      resizes.observe(child);
    }
    // A child added or removed while the scroller holds its height changes what overflows.
    const additions = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof Element) {
            resizes.observe(node);
          }
        }
      }
      remeasure();
    });
    additions.observe(scroller, { childList: true });
    scroller.addEventListener('scroll', onScroll, { passive: true });
    scroller.addEventListener('pointerenter', onPointerEnter);
    scroller.addEventListener('pointerleave', onPointerLeave);
    scroller.addEventListener('focusin', onFocusIn);
    scroller.addEventListener('focusout', onFocusOut);
    remeasure();
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(scrollEnd);
      resizes.disconnect();
      additions.disconnect();
      scroller.removeEventListener('scroll', onScroll);
      scroller.removeEventListener('pointerenter', onPointerEnter);
      scroller.removeEventListener('pointerleave', onPointerLeave);
      scroller.removeEventListener('focusin', onFocusIn);
      scroller.removeEventListener('focusout', onFocusOut);
      r.overflowing = false;
      r.hovered = false;
      r.focused = false;
      r.scrolling = false;
      show(root, r);
    };
  }, [scroller]);

  // The wheel over the thumb scrolls the scroller, which lies under the bars, not the page: a
  // listener that is not passive, so it can keep the page still.
  useEffect(() => {
    const thumb = thumbRef.current;
    if (scroller === null || thumb === null) {
      return;
    }
    const onWheel = (event: WheelEvent) => {
      const unit =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? WHEEL_LINE_PX
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? scroller.clientHeight
            : 1;
      scroller.scrollBy({ top: event.deltaY * unit, behavior: 'instant' });
      event.preventDefault();
    };
    thumb.addEventListener('wheel', onWheel, { passive: false });
    return () => thumb.removeEventListener('wheel', onWheel);
  }, [scroller]);

  const { moveProps } = useMove({
    onMoveStart: () => {
      drag.current = { start: scroller?.scrollTop ?? 0, travel: 0 };
      reasons.current.dragging = true;
      show(rootRef.current, reasons.current);
    },
    // From the drag's start, so the scroller does not drift once it stops at an end.
    onMove: ({ deltaY }) => {
      drag.current.travel += deltaY;
      scroller?.scrollTo({
        top: drag.current.start + drag.current.travel * ratio.current,
        behavior: 'instant',
      });
    },
    onMoveEnd: () => {
      reasons.current.dragging = false;
      show(rootRef.current, reasons.current);
    },
  });
  const { hoverProps } = useHover({
    onHoverChange: (isHovering) => {
      reasons.current.thumbHovered = isHovering;
      show(rootRef.current, reasons.current);
    },
  });
  // Pressing the thumb never moves the focus: an open ComboBox keeps its input focused and stays
  // open, a list keeps its focused option. (React Aria keeps a press on its own scroller from
  // moving the focus the same way.) It also keeps a drag from selecting text.
  const keepFocus = {
    onMouseDown: (event: MouseEvent) => event.preventDefault(),
  };
  const styles = scrollBarsStyles({ layer });
  return (
    <div
      ref={rootRef}
      aria-hidden
      data-scroll-bars=''
      className={styles.root({ className: 'group/bars' })}
    >
      <div className={styles.track()}>
        <div
          ref={thumbRef}
          {...mergeProps(moveProps, hoverProps, keepFocus)}
          className={styles.thumb()}
        />
      </div>
    </div>
  );
};
