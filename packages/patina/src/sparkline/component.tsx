import type { CSSProperties } from 'react';
import { useLocale } from 'react-aria-components';

import {
  areaPath,
  isolatedPoints,
  linearPlace,
  linePath,
} from '../internal/chart/paths.js';
import type { Layer } from '../internal/layer.js';
import { sparklineStyles } from './styles.js';

/**
 * A value, oldest first: a number, `null` for a gap, or `{ x, y }` where the x values are uneven,
 * each x greater than the one before.
 */
export type SparklinePoint =
  number | null | Readonly<{ x?: number; y: number | null }>;

export type SparklineProps = {
  /** The values, oldest first: the last is the latest, which the number beside it states. */
  data: readonly SparklinePoint[];
  /**
   * The trend in words, the sparkline's name for assistive technology, such as "Fell from 2 s to
   * 400 ms over 7 days": the drawing alone says nothing to a screen reader.
   */
  'aria-label': string;
  /**
   * `line` (the default) for a measure over time; `area` for a line over a wash, for an amount;
   * `column` for counts, each its own column from zero.
   */
  variant?: 'line' | 'area' | 'column';
  /**
   * The y range's ends, such as 0 and 100 for a percentage, so a small change is not stretched to
   * the full height. By default the values' own range, from zero for columns.
   */
  min?: number;
  max?: number;
  /** The height in pixels: 32 by default. The width is its container's. */
  height?: number;
  /**
   * The latest value's color: the chart palette's first, `var(--patina-clr-chart-1)`, by default.
   * A token is named by its `--patina-clr-*` variable, which follows the theme and the mode.
   */
  color?: string;
  /** The layer it stands on: `surface` (the default, a card), `canvas` or `overlay`. */
  layer?: Layer;
  /** Layout only, such as a width or a margin. */
  className?: string;
};

/** The drawing's width in its own units: x runs from 0 to 100, so a place is its percentage. */
const WIDTH = 100;
/** Room above and below the values, in pixels, so the line and the latest value's dot are whole. */
const PAD = 4;
/** A column's share of its slot. */
const COLUMN_SHARE = 0.6;

const toPoint = (point: SparklinePoint, index: number) =>
  point === null || typeof point === 'number'
    ? { x: index, y: point }
    : { x: point.x ?? index, y: point.y };

/** The range's ends, where the data gives one value, or none, still a range. */
const span = (low: number, high: number): [number, number] =>
  low < high ? [low, high] : [low - 1, high + 1];

/**
 * A trend in a line, with no axes, no labels and no tooltip, for a number such as a `Stat` beside
 * it: "Response time p50: 180 ms", and the last 7 days under it. It takes its container's width and
 * draws on the first render, with nothing to measure. A gap breaks the line, and a value with a gap
 * on each side stands as a dot. The latest value is marked in `color`, so the eye joins it to the
 * number, and in forced colors in the system's highlight; the trend's words are its name. Time runs
 * the way the locale's text does, so in a right-to-left page the latest value is at the left, as in
 * a `CartesianChart` beside it.
 */
export const Sparkline = ({
  data,
  'aria-label': label,
  variant = 'line',
  min,
  max,
  height = 32,
  color = 'var(--patina-clr-chart-1)',
  layer,
  className,
}: SparklineProps) => {
  const { direction } = useLocale();
  const styles = sparklineStyles({ layer });
  // The latest value's color, as a variable its mark's classes read, so forced colors can replace
  // it.
  const latestColor: CSSProperties & Readonly<{ '--sparkline-color': string }> =
    { '--sparkline-color': color };
  const points = data.map(toPoint);
  const values = points.flatMap((point) => (point.y === null ? [] : [point.y]));
  const isColumn = variant === 'column';
  // With no value at all, a range of its own, so nothing is placed at an infinite height.
  const [low, high] =
    values.length === 0
      ? [0, 1]
      : span(
          min ?? Math.min(...values, ...(isColumn ? [0] : [])),
          max ?? Math.max(...values, ...(isColumn ? [0] : [])),
        );
  const y = linearPlace([low, high], [height - PAD, PAD]);
  const first = points[0]?.x ?? 0;
  const last = points.at(-1)?.x ?? 0;
  // Columns stand one to a slot, by their order; a line's points by their x, a lone one centered.
  const slot = WIDTH / Math.max(1, points.length);
  const x = linearPlace(
    isColumn
      ? [-0.5, points.length - 0.5]
      : first < last
        ? [first, last]
        : [first - 1, first + 1],
    direction === 'rtl' ? [WIDTH, 0] : [0, WIDTH],
  );
  const at = (point: { x: number }, index: number) =>
    isColumn ? x.at(index) : x.at(point.x);
  const latestIndex = points.reduce(
    (found, point, index) => (point.y === null ? found : index),
    -1,
  );
  const latest = points[latestIndex];
  const baseline = isColumn ? y.at(Math.max(low, Math.min(high, 0))) : height;

  return (
    <div role='img' aria-label={label} className={styles.root({ className })}>
      <svg
        aria-hidden
        viewBox={`0 0 ${String(WIDTH)} ${String(height)}`}
        preserveAspectRatio='none'
        height={height}
        className={styles.svg()}
      >
        {isColumn ? (
          points.map((point, index) =>
            point.y === null ? null : (
              <rect
                key={point.x}
                x={x.at(index) - (slot * COLUMN_SHARE) / 2}
                width={slot * COLUMN_SHARE}
                y={Math.min(y.at(point.y), baseline)}
                height={Math.max(1, Math.abs(baseline - y.at(point.y)))}
                className={
                  index === latestIndex
                    ? styles.latestColumn()
                    : styles.column()
                }
                style={index === latestIndex ? latestColor : undefined}
              />
            ),
          )
        ) : (
          <>
            {variant === 'area' && (
              <path
                d={areaPath(points, x, y, baseline)}
                fillOpacity={0.12}
                className={styles.wash()}
              />
            )}
            <path
              d={linePath(points, x, y)}
              strokeWidth={1.5}
              strokeLinecap='round'
              strokeLinejoin='round'
              vectorEffect='non-scaling-stroke'
              className={styles.line()}
            />
          </>
        )}
      </svg>
      {!isColumn &&
        isolatedPoints(points, x, y)
          .filter((point) => point !== latest)
          .map((point) => (
            <span
              key={point.x}
              aria-hidden
              className={styles.isolated()}
              style={{
                left: `${String(x.at(point.x))}%`,
                top: y.at(point.y ?? 0),
              }}
            />
          ))}
      {!isColumn && latest !== undefined && latest.y !== null && (
        <span
          aria-hidden
          className={styles.dot()}
          style={{
            ...latestColor,
            left: `${String(at(latest, latestIndex))}%`,
            top: y.at(latest.y),
          }}
        />
      )}
    </div>
  );
};
