'use client';

import { memo } from 'react';

import { ErrorBars } from './errorbars.js';
import { Fills } from './fills.js';
import { type ChartGeometry, INVERT } from './geometry.js';
import { Lines } from './lines.js';
import { DIMMED } from './marks.js';
import { isHighlighted, type SeriesModel } from './model.js';
import { Points } from './points.js';
import type { cartesianChartStyles } from './styles.js';
import { Thresholds } from './thresholds.js';

type PlotProps = Readonly<{
  geometry: ChartGeometry;
  /** The series shown, in their order. */
  shown: readonly SeriesModel[];
  width: number;
  height: number;
  /**
   * The legend key of the series the reader points at in the legend, which the others make way
   * for.
   */
  highlighted: string | undefined;
  hasBaselineEmphasis: boolean;
  formatY: (value: number) => string;
  thresholdText: (name: string, value: string) => string;
  /** A prefix for the plot's clip paths' ids, unique on the page. */
  idPrefix: string;
  styles: ReturnType<typeof cartesianChartStyles>;
}>;

const isThreshold = (series: SeriesModel) =>
  series.kind === 'x-threshold' || series.kind === 'y-threshold';

/**
 * The plot, drawn in SVG from back to front: the grid, the fills (bands, areas, columns), the
 * thresholds, the lines and the dots of points a line cannot show, the scatters' and bubbles'
 * points, then the error bars. While the chart shows a stretch of its data, a line or a wash that runs past the
 * stretch chosen ends there. The crosshair is drawn over it on its own, so a move of the crosshair
 * redraws none of this. The drawing is hidden from assistive technology: the chart's name, its live
 * readout and its table say it in words.
 */
const PlotDrawing = ({
  geometry,
  shown,
  width,
  height,
  highlighted,
  hasBaselineEmphasis,
  formatY,
  thresholdText,
  idPrefix,
  styles,
}: PlotProps) => {
  const { isInverted, along, x, y, yTicks, baseline } = geometry;
  const opacityOf = (series: SeriesModel) =>
    isHighlighted(series, highlighted) ? 1 : DIMMED;
  const drawn = shown.filter((series) => !isThreshold(series));
  const clipId = `${idPrefix}-view`;
  const fillsId = `${idPrefix}-fills`;
  const { view } = geometry;
  const clip = view === undefined ? undefined : `url(#${clipId})`;
  const viewEnds = view === undefined ? [] : [x.at(view.from), x.at(view.to)];
  const marks = { geometry, drawn, opacityOf, clip, idPrefix };

  // A linear y axis whose foot stands above zero says so, with a break in its foot at the start,
  // so a small difference never reads as a large one.
  const [yStart] = y.domain;
  const isBroken = y.type === 'linear' && yStart > 0;

  return (
    <svg aria-hidden width={width} height={height} className={styles.svg()}>
      <g transform={isInverted ? INVERT : undefined}>
        {yTicks.map((tick) => (
          <line
            key={tick}
            x1={0}
            x2={along}
            y1={Math.round(y.at(tick)) + 0.5}
            y2={Math.round(y.at(tick)) + 0.5}
            className={styles.grid()}
          />
        ))}
        {isBroken && (
          <g
            transform={`translate(${String(x.at(x.domain[0]))},${String(y.at(yStart))})`}
          >
            <rect
              x={-4}
              y={-4}
              width={8}
              height={8}
              className={styles.breakFill()}
            />
            <path
              d='M-5,3L-1,-3M1,3L5,-3'
              strokeWidth={1.25}
              strokeLinecap='round'
              className={styles.reference()}
            />
          </g>
        )}
        {hasBaselineEmphasis && (
          <line
            x1={0}
            x2={along}
            y1={baseline}
            y2={baseline}
            strokeWidth={1}
            className={styles.reference()}
          />
        )}
        {view !== undefined && (
          <clipPath id={clipId}>
            {/* The stretch shown, as tall as the plot, with room for a line along its edge. */}
            <rect
              x={Math.min(...viewEnds)}
              y={-2}
              width={Math.max(...viewEnds) - Math.min(...viewEnds)}
              height={geometry.across + 4}
            />
          </clipPath>
        )}
        <clipPath id={fillsId}>
          {/* A stack stands from zero, which may lie below the axis' foot. */}
          <rect x={-along} y={0} width={along * 3} height={geometry.across} />
        </clipPath>
        <g clipPath={`url(#${fillsId})`}>
          <Fills {...marks} />
        </g>
        <Thresholds
          geometry={geometry}
          thresholds={shown.filter(isThreshold)}
          opacityOf={opacityOf}
          formatY={formatY}
          thresholdText={thresholdText}
          styles={styles}
        />
        <Lines {...marks} styles={styles} />
        <Points {...marks} styles={styles} />
        <ErrorBars {...marks} styles={styles} />
      </g>
    </svg>
  );
};

/** The plot, redrawn only when what it draws changes. */
export const Plot = memo(PlotDrawing);
