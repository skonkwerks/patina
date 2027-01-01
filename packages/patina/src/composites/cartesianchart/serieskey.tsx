'use client';

import { dashArray } from '../../internal/chart/dash.js';
import { LINE_WIDTH } from './marks.js';
import type { SeriesModel } from './model.js';
import { symbolPath, symbolTurn } from './symbols.js';
import { THRESHOLD_WIDTH } from './thresholds.js';

/**
 * A series' key: the mark that stands for it beside its name, its shape the series' own: a short
 * stroke for a line, or for a threshold in its dash, in the text's quieter color unless it has its
 * own; a scatter's own mark, and a circle for a bubble; a square for an area, a column or a band.
 */
export const SeriesKey = ({
  series,
  className,
}: Readonly<{ series: SeriesModel; className?: string }>) => {
  const isThreshold =
    series.kind === 'x-threshold' || series.kind === 'y-threshold';
  if (series.kind === 'line' || isThreshold) {
    const width = isThreshold ? THRESHOLD_WIDTH : LINE_WIDTH;
    return (
      <svg aria-hidden width={16} height={8} className={className}>
        <line
          x1={1}
          x2={15}
          y1={4}
          y2={4}
          stroke={series.color}
          strokeWidth={width}
          strokeLinecap='round'
          strokeDasharray={dashArray(series.dash, width)}
          // A threshold in the text's quieter color is the text's own at a fade, as it is drawn.
          opacity={isThreshold && series.source.color === undefined ? 0.7 : 1}
        />
      </svg>
    );
  }
  if (series.kind === 'scatter' || series.kind === 'bubble') {
    return (
      <svg
        aria-hidden
        width={12}
        height={12}
        viewBox='-6 -6 12 12'
        className={className}
      >
        <path
          d={symbolPath(series.symbol)}
          transform={symbolTurn(series.symbol)}
          fill={series.color}
        />
      </svg>
    );
  }
  return (
    <svg aria-hidden width={10} height={10} className={className}>
      <rect
        width={10}
        height={10}
        rx={2}
        fill={series.color}
        fillOpacity={series.kind === 'range' ? 0.4 : 1}
      />
    </svg>
  );
};
