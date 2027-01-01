'use client';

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
 * A data point: a value positioned at its array index, an `{ x, y }` object for uneven intervals,
 * or `null` for a gap.
 */
export type SparklinePoint =
  | number
  | null
  | Readonly<{
      /** The x value, in ascending order. Defaults to the index of the point. */
      x?: number;
      /** The value, or `null` for a gap. */
      y: number | null;
    }>;

export type SparklineProps = {
  /** The data points, oldest first. The last value is highlighted. */
  data: readonly SparklinePoint[];
  /** The accessible name. Describe the trend, such as "Fell from 2 s to 400 ms over 7 days". */
  'aria-label': string;
  /**
   * The style: `line` for a measure over time, `area` for an amount, `column` for counts. Defaults
   * to `line`.
   */
  variant?: 'line' | 'area' | 'column';
  /**
   * The lower bound of the y range. Defaults to the lowest value, or to at most `0` for columns.
   */
  min?: number;
  /** The upper bound of the y range. Defaults to the highest value. */
  max?: number;
  /** The height in pixels. The width is that of the container. Defaults to 32. */
  height?: number;
  /**
   * The color of the last value, such as a theme variable. Defaults to the first color of the chart
   * palette, `var(--patina-clr-chart-1)`.
   */
  color?: string;
  /**
   * The surface the component is rendered on, which determines its line and fill colors. Defaults
   * to `surface`.
   */
  layer?: Layer;
  /** Additional class names for layout, such as a width. */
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
 * Displays a trend as a compact line, area or column chart without axes, labels or a tooltip, such as
 * beside a `Stat`. It fills the width of its container and is rendered without measuring, so it also
 * renders on the server. A gap breaks the line, and the last value is highlighted. In right-to-left
 * locales, time runs from right to left.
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
