'use client';

import { dashArray } from '../../internal/chart/dash.js';
import { DIMMED } from '../cartesianchart/marks.js';
import { symbolPath, symbolTurn } from '../cartesianchart/symbols.js';
import { THRESHOLD_WIDTH } from '../cartesianchart/thresholds.js';
import type { TimelineGeometry } from './geometry.js';
import { isQuiet, type TimelineSeriesModel } from './model.js';
import type { MarksProps } from './spans.js';
import type { MarkStop } from './stops.js';
import type { TimelineStyles } from './styles.js';

const opacityOf = (
  series: TimelineSeriesModel,
  highlighted: string | undefined,
) =>
  highlighted === undefined || highlighted === series.key ? undefined : DIMMED;

const marksOf = ({ bands }: TimelineGeometry): readonly MarkStop[] =>
  (bands[0]?.row === undefined ? (bands[0]?.stops ?? []) : []).flatMap(
    (stop) => (stop.kind === 'span' ? [] : [stop]),
  );

/** The axis' ticks and the thresholds, as lines down a part of the plot. */
export const Uprights = ({
  geometry,
  height,
  highlighted,
  styles,
}: Pick<MarksProps, 'geometry' | 'highlighted'> &
  Readonly<{ height: number; styles: TimelineStyles }>) => (
  <>
    <g className={styles.grid()} opacity={0.6}>
      {geometry.xTicks.map((tick) => {
        const at = geometry.x.at(tick);
        return <line key={tick} x1={at} x2={at} y1={0} y2={height} />;
      })}
    </g>
    {marksOf(geometry).flatMap(({ marks }) =>
      marks.map((mark) => {
        if (mark.kind !== 'threshold') {
          return null;
        }
        const at = geometry.x.at(mark.at);
        return (
          <line
            key={mark.key}
            data-threshold={mark.series.key}
            x1={at}
            x2={at}
            y1={0}
            y2={height}
            stroke={mark.series.color}
            strokeWidth={THRESHOLD_WIDTH}
            strokeDasharray={dashArray(mark.series.dash, THRESHOLD_WIDTH)}
            opacity={opacityOf(mark.series, highlighted)}
            className={
              isQuiet(mark.series)
                ? styles.quiet({ className: styles.barEdge() })
                : styles.barEdge()
            }
          />
        );
      }),
    )}
  </>
);

/**
 * The events' row: each event's marker at its time, and each threshold's name beside its line, on
 * the side with more room.
 */
export const Track = ({
  geometry,
  rowHeight,
  highlighted,
  isNamed,
  options,
  writer,
  styles,
}: MarksProps) => {
  const band = geometry.bands[0];
  if (band === undefined) {
    return null;
  }
  const middle = rowHeight / 2;
  return marksOf(geometry).map((stop) => (
    <g
      key={stop.key}
      {...(isNamed
        ? {
            role: 'img',
            'aria-roledescription': writer.roleOf(stop.kind),
            'aria-label': writer.stopText(band, stop, options),
          }
        : undefined)}
    >
      {stop.marks.map((mark) => {
        const at = geometry.x.at(mark.at);
        if (mark.kind === 'threshold') {
          const isPastMiddle = at > geometry.width / 2;
          return (
            <text
              key={mark.key}
              x={at + (isPastMiddle ? -5 : 5)}
              y={middle}
              dominantBaseline='central'
              direction='ltr'
              textAnchor={isPastMiddle ? 'end' : 'start'}
              className={styles.markLabel()}
            >
              {mark.series.name}
            </text>
          );
        }
        if (mark.kind !== 'event') {
          return null;
        }
        return (
          <g
            key={mark.key}
            transform={`translate(${String(at)},${String(middle)})`}
            opacity={opacityOf(mark.series, highlighted)}
            className={isQuiet(mark.series) ? styles.quiet() : undefined}
          >
            <path
              data-event={mark.key}
              d={symbolPath(mark.series.symbol)}
              transform={symbolTurn(mark.series.symbol)}
              fill={mark.series.color}
              className={styles.shape()}
            />
          </g>
        );
      })}
    </g>
  ));
};
