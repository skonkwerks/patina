'use client';

import { dashArray } from '../../internal/chart/dash.js';
import { isolatedPoints, linePath } from '../../internal/chart/paths.js';
import {
  DOT_RADIUS,
  LINE_WIDTH,
  type MarksProps,
  RING_WIDTH,
  zoned,
} from './marks.js';
import { placedPoints } from './stack.js';
import type { cartesianChartStyles } from './styles.js';

type Styles = ReturnType<typeof cartesianChartStyles>;

/**
 * The lines, in front: each line and area's edge, 2px with round ends, and a dot for each point a
 * line cannot show, with no value on either side of it.
 */
export const Lines = (props: MarksProps & Readonly<{ styles: Styles }>) => {
  const { geometry, drawn, opacityOf, clip, styles } = props;
  const { x, y } = geometry;
  return drawn
    .filter((series) => series.kind === 'line' || series.kind === 'area')
    .map((series) => (
      <g key={series.key} opacity={opacityOf(series)}>
        {zoned(series, props, (color, dash) => (
          <>
            <path
              clipPath={clip}
              d={linePath(placedPoints(series), x, y, series.curve)}
              fill='none'
              stroke={color}
              strokeWidth={LINE_WIDTH}
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeDasharray={dashArray(dash, LINE_WIDTH)}
            />
            {isolatedPoints(placedPoints(series), x, y)
              .filter((point) => geometry.isInView(point.x))
              .map((point) => (
                <circle
                  key={point.x}
                  cx={x.at(point.x)}
                  cy={y.at(point.y ?? 0)}
                  r={DOT_RADIUS + RING_WIDTH / 2}
                  fill={color}
                  strokeWidth={RING_WIDTH}
                  className={styles.ring()}
                />
              ))}
          </>
        ))}
      </g>
    ));
};
