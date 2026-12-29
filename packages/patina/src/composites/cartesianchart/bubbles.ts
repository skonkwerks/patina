import type { AxisType } from '../../internal/chart/scale.js';
import type { SeriesModel } from './model.js';

/** The radius of the largest bubble, and the least of any that has a size, in pixels. */
const BUBBLE_RADIUS = { most: 28, least: 4 };

/** The size axis a bubble series is measured on; every series that names none shares one. */
const sizeAxisOf = ({ source }: SeriesModel) =>
  source.type === 'bubble' ? source.sizeAxis : undefined;

/**
 * The values an axis must reach past the outermost of `values` for the bubbles there to stand
 * whole, measured as the axis spreads them, so in powers of ten on a logarithmic one.
 */
export const bubbleEnds = (
  values: readonly number[],
  length: number,
  type: AxisType,
): readonly number[] => {
  const isLogarithmic = type === 'logarithmic';
  const placed = values
    .map((value) => (isLogarithmic ? Math.log10(value) : value))
    .filter(Number.isFinite);
  const inner = length - 2 * BUBBLE_RADIUS.most;
  if (placed.length === 0 || inner <= 0) {
    return [];
  }
  const [low, high] = [Math.min(...placed), Math.max(...placed)];
  const room = ((high - low) * BUBBLE_RADIUS.most) / inner;
  return [low - room, high + room].map((end) =>
    isLogarithmic ? 10 ** end : end,
  );
};

/**
 * A bubble's radius: its area in proportion to its size, the largest on its size axis the widest,
 * in view or not, so a bubble keeps its size as the chart zooms.
 */
export const bubbleRadius = (bubbles: readonly SeriesModel[]) => {
  const mostOn = new Map<string | undefined, number>();
  for (const series of bubbles) {
    const axis = sizeAxisOf(series);
    mostOn.set(
      axis,
      Math.max(
        mostOn.get(axis) ?? 0,
        ...series.points.map((point) => point.size ?? 0),
      ),
    );
  }
  return (series: SeriesModel, size = 0) => {
    const most = mostOn.get(sizeAxisOf(series)) ?? 0;
    return size <= 0 || most <= 0
      ? 0
      : Math.max(
          BUBBLE_RADIUS.least,
          BUBBLE_RADIUS.most * Math.sqrt(size / most),
        );
  };
};
