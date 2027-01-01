'use client';

import { columnPlace } from '../../internal/chart/paths.js';
import type { MarksProps } from './marks.js';
import type { cartesianChartStyles } from './styles.js';

/** An error bar's line, and half the length of the cap at each of its ends. */
const BAR_WIDTH = 1.5;
const CAP = 5;
/** The bar's outline in the layer's own color, which keeps it clear on a dark column. */
const OUTLINE_WIDTH = 4;

/**
 * The error bars, over every other mark: at each x, a line from the low value to the high with a
 * cap at each end, on the series it is linked to, so over its own column in a group of them. It is
 * drawn in the layer's quieter text color unless it has its own, which stands clear of its column.
 */
export const ErrorBars = ({
  geometry,
  drawn,
  opacityOf,
  styles,
}: MarksProps &
  Readonly<{ styles: ReturnType<typeof cartesianChartStyles> }>) => {
  const { x, y, columns, slotWidth, isInView } = geometry;
  return drawn
    .filter((series) => series.kind === 'errorbar')
    .map((series) => {
      const column = columns.findIndex((each) => each.key === series.leaderKey);
      const isStacked = columns[column]?.stack !== undefined;
      const place =
        column < 0 || isStacked
          ? undefined
          : columnPlace(slotWidth, columns.length, column);
      const shift = place === undefined ? 0 : place.offset + place.width / 2;
      return (
        <g
          key={series.key}
          opacity={opacityOf(series)}
          stroke={series.color}
          strokeWidth={BAR_WIDTH}
          fill='none'
        >
          {(series.placedRange ?? series.range).map((point, index) => {
            if (
              point.low === null ||
              point.high === null ||
              !isInView(point.x) ||
              !x.holds(point.x) ||
              !y.holds(point.low) ||
              !y.holds(point.high)
            ) {
              return null;
            }
            const at = x.at(point.x) + shift;
            const [left, right] = [at - CAP, at + CAP].map(String);
            const [low, high] = [y.at(point.low), y.at(point.high)].map(String);
            const d = `M${left},${low}H${right}M${left},${high}H${right}M${String(at)},${low}V${high}`;
            return (
              <g key={`${String(point.x)}-${String(index)}`}>
                <path
                  d={d}
                  strokeWidth={OUTLINE_WIDTH}
                  className={styles.ring()}
                />
                <path data-errorbar d={d} />
              </g>
            );
          })}
        </g>
      );
    });
};
