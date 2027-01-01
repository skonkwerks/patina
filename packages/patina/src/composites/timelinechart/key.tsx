'use client';

import { dashArray } from '../../internal/chart/dash.js';
import { symbolPath, symbolTurn } from '../cartesianchart/symbols.js';
import { THRESHOLD_WIDTH } from '../cartesianchart/thresholds.js';
import { isQuiet, type TimelineSeriesModel } from './model.js';
import type { TimelineStyles } from './styles.js';

/**
 * A series' key, the mark that stands for it beside its name: a bar for spans, its marker for
 * events, and a stroke in its dash for a threshold.
 */
export const TimelineSeriesKey = ({
  series,
  className,
  styles,
}: Readonly<{
  series: TimelineSeriesModel;
  className?: string;
  styles: TimelineStyles;
}>) => {
  const { color } = series;
  const svgClass = isQuiet(series) ? styles.quiet({ className }) : className;
  switch (series.kind) {
    case 'span':
      return (
        <svg aria-hidden width={12} height={10} className={svgClass}>
          <rect
            x={0.5}
            y={0.5}
            width={11}
            height={9}
            rx={2.5}
            fill={color}
            fillOpacity={0.35}
            stroke={color}
            className={styles.keyBar()}
          />
        </svg>
      );
    case 'event':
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
            className={styles.shape()}
          />
        </svg>
      );
    case 'threshold':
      return (
        <svg aria-hidden width={16} height={4} className={svgClass}>
          <path
            d='M1,2H15'
            stroke={color}
            strokeWidth={THRESHOLD_WIDTH}
            strokeDasharray={dashArray(series.dash, THRESHOLD_WIDTH)}
            className={styles.barEdge()}
          />
        </svg>
      );
  }
};
