'use client';

import { dashArray } from '../../internal/chart/dash.js';
import { symbolPath, symbolTurn } from '../cartesianchart/symbols.js';
import { isQuiet, type LaneSeriesModel } from './model.js';
import type { LaneStyles } from './styles.js';

/**
 * A series' key, the mark that stands for it beside its name: a square for a lane, an arrow for a
 * flow, a stroke in its dash for an interval, and a marker's own mark.
 */
export const LaneSeriesKey = ({
  series,
  className,
  styles,
}: Readonly<{
  series: LaneSeriesModel;
  className?: string;
  styles: LaneStyles;
}>) => {
  const { color } = series;
  const svgClass = isQuiet(series) ? styles.quiet({ className }) : className;
  switch (series.kind) {
    case 'lane':
      return (
        <svg aria-hidden width={10} height={10} className={svgClass}>
          <rect
            width={10}
            height={10}
            rx={2}
            fill={color}
            className={styles.laneShape()}
          />
        </svg>
      );
    case 'flow':
      return (
        <svg aria-hidden width={10} height={14} className={svgClass}>
          <path
            d='M5,1V9'
            stroke={color}
            strokeWidth={1.5}
            className={styles.laneStroke()}
          />
          <path
            d='M1.5,8H8.5L5,13Z'
            fill={color}
            className={styles.laneShape()}
          />
        </svg>
      );
    case 'interval':
      return (
        <svg aria-hidden width={16} height={8} className={svgClass}>
          <path
            d='M1,7V2H15V7'
            fill='none'
            stroke={color}
            strokeWidth={1.5}
            strokeDasharray={dashArray(series.dash, 1)}
            className={styles.laneStroke()}
          />
        </svg>
      );
    case 'marker':
      return (
        <svg
          aria-hidden
          width={12}
          height={12}
          viewBox='-6 -6 12 12'
          className={svgClass}
        >
          <path
            d={symbolPath(series.symbol)}
            transform={symbolTurn(series.symbol)}
            fill={color}
            className={styles.laneShape()}
          />
        </svg>
      );
  }
};
