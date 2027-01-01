'use client';

import { INVERT } from './geometry.js';
import { type MarksProps, RING_WIDTH } from './marks.js';
import type { SeriesModel } from './model.js';
import type { cartesianChartStyles } from './styles.js';
import { symbolPath, symbolTurn } from './symbols.js';

/** How much of what is behind a bubble shows through it, so one never hides another. */
const BUBBLE_OPACITY = 0.5;
/**
 * The points of the scatter and bubble series: a ringed mark in the series' shape, or a circle
 * whose area is its size, each see-through so none hides another. The largest bubbles are drawn
 * first, under the smaller.
 */
export const Points = ({
  geometry,
  drawn,
  opacityOf,
  styles,
}: MarksProps &
  Readonly<{ styles: ReturnType<typeof cartesianChartStyles> }>) => {
  const { isInverted, x, y, radiusOf, isInView } = geometry;
  const pointsOf = (series: SeriesModel) =>
    series.points
      .flatMap((point, index) =>
        point.y !== null &&
        isInView(point.x) &&
        x.holds(point.x) &&
        y.holds(point.y)
          ? [{ index, cx: x.at(point.x), cy: y.at(point.y), size: point.size }]
          : [],
      )
      .sort((a, b) => (b.size ?? 0) - (a.size ?? 0));
  return drawn
    .filter((series) => series.kind === 'scatter' || series.kind === 'bubble')
    .map((series) => (
      <g key={series.key} opacity={opacityOf(series)}>
        {pointsOf(series).map(({ index, cx, cy, size }) =>
          series.kind === 'bubble' ? (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r={radiusOf(series, size)}
              fill={series.color}
              fillOpacity={BUBBLE_OPACITY}
              stroke={series.color}
            />
          ) : (
            <path
              key={index}
              d={symbolPath(series.symbol)}
              // Swapped back in an inverted chart, so a triangle keeps its foot on the ground.
              transform={`translate(${String(cx)},${String(cy)}) ${isInverted ? INVERT : ''} ${symbolTurn(series.symbol)}`}
              fill={series.color}
              strokeWidth={RING_WIDTH / 2}
              className={styles.ring()}
            />
          ),
        )}
      </g>
    ));
};
