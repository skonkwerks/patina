'use client';

import { useMemo, useState } from 'react';

import type { CartesianChartProps, CartesianChartZoomRange } from './types.js';
import { toZoomSpan, type ZoomSpan } from './zoomspan.js';

/** What the reader last did to the zoom, which the chart says to a screen reader. */
export type ZoomEvent =
  | Readonly<{ type: 'entered' | 'repeated' | 'canceled' | 'reset' }>
  | Readonly<{ type: 'started'; at: number }>
  | Readonly<{ type: 'zoomed'; span: ZoomSpan }>;

/** The zoom, as the plot and its controls use it. */
export type Zoom = Readonly<{
  /** Whether the chart can be zoomed. */
  isZoomable: boolean;
  /** The stretch of the x axis shown, while the chart is zoomed. */
  span: ZoomSpan | undefined;
  /** Whether the reader is choosing a range, and the end chosen first. */
  isChoosing: boolean;
  start: number | undefined;
  lastEvent: ZoomEvent | undefined;
  /** Starts choosing a range; the chart then puts the focus on the plot. */
  enter: () => void;
  /** Stops choosing one, and keeps the zoom as it stands. */
  exit: () => void;
  /** Takes an x as the range's first end, or, with that chosen, as its other, which zooms. */
  choose: (x: number) => void;
  /** Zooms into the range between two x values, in either order. */
  select: (from: number, to: number) => void;
  reset: () => void;
}>;

/**
 * The chart's zoom: the app's `zoomRange` while it gives one (`null` for the full range), or else
 * the chart's own. A range is chosen by a drag across the plot, or in the zoom mode by two presses,
 * its first end and its other, each where the crosshair stands. A range of one x is no range.
 */
export const useZoom = ({
  isZoomable,
  zoomRange,
  onZoomRangeChange,
  rangeKey,
}: Readonly<{
  isZoomable: boolean;
  zoomRange: CartesianChartProps['zoomRange'];
  onZoomRangeChange: CartesianChartProps['onZoomRangeChange'];
  /** What the app calls the range it chose: another one ends the zoom within the last, unsaid. */
  rangeKey?: string | undefined;
}>): Zoom => {
  const [ownRange, setOwnRange] = useState<CartesianChartZoomRange | null>(
    null,
  );
  const [choice, setChoice] = useState<
    Readonly<{ start: number | undefined }> | undefined
  >(undefined);
  const [lastEvent, setLastEvent] = useState<ZoomEvent | undefined>(undefined);
  const [lastRangeKey, setLastRangeKey] = useState(rangeKey);
  if (lastRangeKey !== rangeKey) {
    setLastRangeKey(rangeKey);
    setOwnRange(null);
    setChoice(undefined);
    setLastEvent(undefined);
  }
  const range = zoomRange === undefined ? ownRange : zoomRange;
  const span = useMemo(
    () => (isZoomable ? toZoomSpan(range) : undefined),
    [isZoomable, range],
  );
  const isChoosing = isZoomable && choice !== undefined;

  const change = (next: CartesianChartZoomRange | null) => {
    if (zoomRange === undefined) {
      setOwnRange(next);
    }
    onZoomRangeChange?.(next);
  };
  const select = (from: number, to: number) => {
    if (from === to) {
      return;
    }
    const next = { from: Math.min(from, to), to: Math.max(from, to) };
    setChoice(undefined);
    setLastEvent({ type: 'zoomed', span: next });
    change({ x: { startValue: next.from, endValue: next.to } });
  };

  return {
    isZoomable,
    span,
    isChoosing,
    start: isChoosing ? choice.start : undefined,
    lastEvent,
    enter: () => {
      if (isZoomable && !isChoosing) {
        setChoice({ start: undefined });
        setLastEvent({ type: 'entered' });
      }
    },
    exit: () => {
      if (isChoosing) {
        setChoice(undefined);
        setLastEvent({ type: 'canceled' });
      }
    },
    choose: (x) => {
      if (choice?.start === undefined) {
        setChoice({ start: x });
        setLastEvent({ type: 'started', at: x });
      } else if (choice.start === x) {
        setLastEvent({ type: 'repeated' });
      } else {
        select(choice.start, x);
      }
    },
    select,
    reset: () => {
      if (span !== undefined) {
        setLastEvent({ type: 'reset' });
        change(null);
      }
    },
  };
};
