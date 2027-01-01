'use client';

import {
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';

/** How far the pointer moves, in pixels, before a press is a drag. */
const DRAG_THRESHOLD = 10;

/** The pointer's place on the page. */
export type PagePlace = Readonly<{ clientX: number; clientY: number }>;

type Press = PagePlace &
  Readonly<{ element: HTMLElement; pointerId: number; from: number }>;

type ZoomDragOptions = Readonly<{
  isEnabled: boolean;
  /** The x value nearest a place on the page, over the plot or past its ends. */
  nearestTo: (element: HTMLElement, place: PagePlace) => number | undefined;
  onSelect: (from: number, to: number) => void;
}>;

/**
 * A drag across the plot, which selects the range between the x values nearest its two ends. It is
 * followed on the document, so it may leave the plot and come back. `drag` is the range so far.
 * The press React Aria sees at its end is not the reader's: `wasDragged` says so.
 */
export const useZoomDrag = ({
  isEnabled,
  nearestTo,
  onSelect,
}: ZoomDragOptions) => {
  const [press, setPress] = useState<Press | undefined>(undefined);
  const [drag, setDrag] = useState<
    Readonly<{ from: number; to: number }> | undefined
  >(undefined);
  const hasMoved = useRef(false);

  const onMove = useEffectEvent((event: PointerEvent) => {
    if (press === undefined || event.pointerId !== press.pointerId) {
      return;
    }
    // A release the page never heard of, such as one a context menu took.
    if (event.buttons === 0) {
      setPress(undefined);
      setDrag(undefined);
      return;
    }
    const distance = Math.hypot(
      event.clientX - press.clientX,
      event.clientY - press.clientY,
    );
    if (!hasMoved.current && distance < DRAG_THRESHOLD) {
      return;
    }
    hasMoved.current = true;
    const to = nearestTo(press.element, event);
    setDrag(to === undefined ? undefined : { from: press.from, to });
  });
  const onEnd = useEffectEvent((event: PointerEvent) => {
    if (press === undefined || event.pointerId !== press.pointerId) {
      return;
    }
    setPress(undefined);
    setDrag(undefined);
    // The browser cancels a touch it takes for a scroll.
    const to =
      event.type === 'pointerup' && hasMoved.current
        ? nearestTo(press.element, event)
        : undefined;
    if (to !== undefined) {
      onSelect(press.from, to);
    }
  });

  useEffect(() => {
    if (press === undefined) {
      return;
    }
    const page = press.element.ownerDocument;
    const move = (event: PointerEvent) => onMove(event);
    const end = (event: PointerEvent) => onEnd(event);
    page.addEventListener('pointermove', move);
    page.addEventListener('pointerup', end);
    page.addEventListener('pointercancel', end);
    return () => {
      page.removeEventListener('pointermove', move);
      page.removeEventListener('pointerup', end);
      page.removeEventListener('pointercancel', end);
    };
  }, [press]);

  return {
    drag,
    wasDragged: () => hasMoved.current,
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
      hasMoved.current = false;
      const from = nearestTo(event.currentTarget, event);
      if (
        isEnabled &&
        event.isPrimary &&
        event.button === 0 &&
        // On a Mac, a Control-press opens the context menu.
        !event.ctrlKey &&
        from !== undefined
      ) {
        const { clientX, clientY, pointerId, currentTarget } = event;
        setPress({
          element: currentTarget,
          pointerId,
          clientX,
          clientY,
          from,
        });
      }
    },
  };
};
