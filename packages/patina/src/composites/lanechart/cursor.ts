'use client';

import {
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  useState,
} from 'react';
import {
  mergeProps,
  useFocusRing,
  useFocusVisible,
  usePress,
} from 'react-aria';

import { nearestPosition } from '../../internal/chart/positions.js';
import { inPlot, LEAST_TO_ZOOM } from '../cartesianchart/crosshair.js';
import type { Zoom } from '../cartesianchart/zoom.js';
import { type PagePlace, useZoomDrag } from '../cartesianchart/zoomdrag.js';
import type { LaneGeometry } from './geometry.js';
import { isStopKey, stopAfterKey } from './stops.js';
import type { LaneChartProps } from './types.js';

type CursorOptions = Readonly<{
  held: LaneChartProps['cursor'];
  defaultCursor: number | undefined;
  onCursorChange: LaneChartProps['onCursorChange'];
  geometry: LaneGeometry;
  isRightToLeft: boolean;
  hasTooltip: boolean;
  zoom: Zoom;
}>;

/**
 * The time chosen (the cursor) and the time looked at (the crosshair). The pointer and the focus
 * move the crosshair alone; a press or a key chooses a stop, the nearest or the next, which moves
 * the crosshair with it and is said once by the live readout. A press where the cursor already
 * stands, Enter or Space pins the tooltip. A controlled cursor moves only once the app gives back
 * the time asked for, and nothing is said before; one the app sets itself is not said. While a
 * range is chosen to zoom into, presses and keys choose its ends, and the cursor stays.
 */
export const useCursor = ({
  held,
  defaultCursor,
  onCursorChange,
  geometry,
  isRightToLeft,
  hasTooltip,
  zoom,
}: CursorOptions) => {
  const { stops, x: scale, from, to } = geometry;
  const [own, setOwn] = useState<number | null>(defaultCursor ?? null);
  const given = held === undefined ? own : held;
  // A time that is no number is none.
  const cursor = Number.isFinite(given) ? given : null;
  const inView =
    cursor !== null && cursor >= from && cursor <= to ? cursor : undefined;
  const stands = (x: number | undefined) =>
    x !== undefined && (x === inView || stops.includes(x)) ? x : undefined;

  const { focusProps, isFocusVisible, isFocused } = useFocusRing();
  // Whether what the reader last used was the keyboard, wherever the focus was.
  const { isFocusVisible: isByKeyboard } = useFocusVisible();
  const [active, setActive] = useState<number | undefined>(undefined);
  const [pinnedAt, setPinnedAt] = useState<number | undefined>(undefined);
  const [isSpoken, setIsSpoken] = useState(false);
  // What a press or a key asked for, until the cursor is there.
  const [asked, setAsked] = useState<number | undefined>(undefined);
  const [lastCursor, setLastCursor] = useState(cursor);
  const [wasChoosing, setWasChoosing] = useState(zoom.isChoosing);
  if (lastCursor !== cursor) {
    setLastCursor(cursor);
    setAsked(undefined);
    if (asked !== undefined && cursor === asked) {
      setActive(cursor);
      setIsSpoken(true);
    } else if (active !== undefined && active === lastCursor) {
      setActive(inView);
      setIsSpoken(false);
    }
  }
  if (wasChoosing !== zoom.isChoosing) {
    setWasChoosing(zoom.isChoosing);
    if (wasChoosing) {
      setActive(isFocused ? (inView ?? stops.at(-1)) : undefined);
      setIsSpoken(false);
    }
  }
  const crosshair = stands(active);
  const pinned = hasTooltip && stops.length > 0 ? stands(pinnedAt) : undefined;
  // A time no longer drawn is forgotten, so it is not back when new data has it again.
  if (active !== crosshair) {
    setActive(undefined);
  }
  if (pinnedAt !== pinned) {
    setPinnedAt(undefined);
  }

  const show = (x: number | undefined, byKey: boolean) => {
    setActive(x);
    setIsSpoken(byKey);
  };
  const change = (next: number | null) => {
    if (next === cursor) {
      return;
    }
    if (held === undefined) {
      setOwn(next);
    }
    onCursorChange?.(next);
  };
  /** Chooses a stop from the plot, which is said once the cursor is there. */
  const choose = (x: number) => {
    if (x === cursor) {
      show(x, true);
    } else {
      setAsked(x);
      change(x);
    }
  };
  const pin = (x: number | undefined) => {
    if (hasTooltip && x !== undefined) {
      show(x, false);
      setPinnedAt(x);
    }
  };

  const nearestTo = (element: HTMLElement, place: PagePlace) =>
    stops[
      nearestPosition(
        stops,
        scale.valueAt(place.clientX - element.getBoundingClientRect().left),
      )
    ];
  const { drag, wasDragged, onPointerDown } = useZoomDrag({
    isEnabled: zoom.isZoomable && stops.length >= LEAST_TO_ZOOM,
    nearestTo,
    onSelect: zoom.select,
  });

  const { pressProps } = usePress({
    onPress: (event) => {
      if (event.pointerType === 'keyboard' || event.pointerType === 'virtual') {
        if (!zoom.isChoosing) {
          pin(inView ?? crosshair);
        } else if (crosshair !== undefined) {
          zoom.choose(crosshair);
        }
        return;
      }
      const x = stops[nearestPosition(stops, scale.valueAt(event.x))];
      if (wasDragged() || x === undefined) {
        return;
      }
      if (zoom.isChoosing) {
        show(x, false);
        zoom.choose(x);
      } else if (x === inView) {
        pin(x);
      } else {
        show(x, false);
        choose(x);
      }
    },
  });

  const plotProps: HTMLAttributes<HTMLDivElement> = mergeProps(
    pressProps,
    focusProps,
    {
      tabIndex: 0,
      onPointerDown: inPlot(onPointerDown),
      onPointerMove: inPlot((event: PointerEvent<HTMLDivElement>) =>
        show(nearestTo(event.currentTarget, event), false),
      ),
      onPointerLeave: () => {
        if (!isFocused) {
          show(undefined, false);
        }
      },
      onKeyDown: inPlot((event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape') {
          if (zoom.isChoosing || crosshair !== undefined) {
            // Escape does this alone: a dialog around the chart stays open.
            event.preventDefault();
            event.stopPropagation();
          }
          if (zoom.isChoosing) {
            zoom.exit();
          } else if (crosshair !== undefined) {
            show(undefined, true);
          }
          return;
        }
        if (!isStopKey(event.key)) {
          return;
        }
        event.preventDefault();
        const next = stopAfterKey(
          stops,
          zoom.isChoosing ? crosshair : (inView ?? crosshair),
          event.key,
          isRightToLeft,
        );
        if (next === undefined) {
          return;
        }
        if (zoom.isChoosing) {
          show(next, true);
          return;
        }
        if (inView !== undefined && crosshair !== inView) {
          show(inView, false);
        }
        choose(next);
      }),
      onFocus: inPlot(() => {
        if (crosshair === undefined) {
          // A press moves the focus here too, and says what it chose on its own.
          show(inView ?? stops.at(-1), isByKeyboard);
        }
      }),
      onBlur: () => show(undefined, false),
    },
  );
  /** With nothing to move through, only what hears the focus leave. */
  const idleProps: HTMLAttributes<HTMLDivElement> = focusProps;

  const choosing =
    drag ??
    (zoom.isChoosing && crosshair !== undefined
      ? { from: zoom.start ?? crosshair, to: crosshair }
      : undefined);
  return {
    cursor,
    /** The cursor, while it is in the stretch in view. */
    inView,
    crosshair: drag?.to ?? crosshair,
    choosing,
    pinned: choosing === undefined ? pinned : undefined,
    unpin: () => {
      if (pinned !== undefined) {
        show(pinned, false);
      }
      setPinnedAt(undefined);
    },
    spokenAt: isSpoken ? crosshair : undefined,
    /** Sets it from outside the plot, unsaid: from the table, or by the app. */
    setCursor: (next: number | null) => {
      setAsked(undefined);
      change(next);
    },
    isFocusVisible,
    plotProps,
    idleProps,
  };
};

export type Cursor = ReturnType<typeof useCursor>;
