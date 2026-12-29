import type { AxisType } from '../../internal/chart/scale.js';
import type { CartesianChartZoomRange } from './types.js';

/** The stretch of the x axis the chart is zoomed into, its ends in order. */
export type ZoomSpan = Readonly<{ from: number; to: number }>;

/**
 * The stretch an app's range asks for, whichever way round its ends are; none for a range with no
 * x, or with an end that is no number.
 */
export const toZoomSpan = (
  range: CartesianChartZoomRange | null | undefined,
): ZoomSpan | undefined => {
  if (range?.x === undefined) {
    return undefined;
  }
  const { startValue, endValue } = range.x;
  return Number.isFinite(startValue) && Number.isFinite(endValue)
    ? {
        from: Math.min(startValue, endValue),
        to: Math.max(startValue, endValue),
      }
    : undefined;
};

/** A stretch the axis can show: a logarithmic axis has no place for one that reaches zero. */
export const zoomOn = (type: AxisType, zoom: ZoomSpan | undefined) =>
  type === 'logarithmic' && zoom !== undefined && zoom.from <= 0
    ? undefined
    : zoom;

export const isInZoom = (zoom: ZoomSpan | undefined, x: number) =>
  zoom === undefined || (x >= zoom.from && x <= zoom.to);

/**
 * The values a line through the points takes within the stretch: its points' there, and where it
 * crosses each end, so a line whose points all stand outside still has its place on the y axis.
 */
export const lineValuesIn = (
  points: readonly Readonly<{ x: number; y: number | null }>[],
  zoom: ZoomSpan | undefined,
): readonly (number | null)[] =>
  points.flatMap((point, index) => {
    const own = isInZoom(zoom, point.x) ? [point.y] : [];
    const next = points[index + 1];
    if (zoom === undefined || next === undefined) {
      return own;
    }
    const [y, nextY] = [point.y, next.y];
    if (y === null || nextY === null) {
      return own;
    }
    const [low, high] = [Math.min(point.x, next.x), Math.max(point.x, next.x)];
    const crossings = [zoom.from, zoom.to]
      .filter((end) => end > low && end < high)
      .map((end) => y + ((nextY - y) * (end - point.x)) / (next.x - point.x));
    return [...own, ...crossings];
  });
