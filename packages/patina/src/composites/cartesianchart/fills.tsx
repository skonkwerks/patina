'use client';

import type { ReactNode } from 'react';

import {
  areaPath,
  columnPlace,
  rangePath,
} from '../../internal/chart/paths.js';
import {
  AREA_OPACITY,
  columnPath,
  type MarksProps,
  RANGE_OPACITY,
  STACK_GAP,
  STACKED_AREA_OPACITY,
  zoned,
} from './marks.js';
import type { SeriesModel } from './model.js';

/** The fills, behind the thresholds and the lines: bands, then areas' washes, then columns. */
export const Fills = (props: MarksProps) => {
  const { geometry, drawn, opacityOf, clip } = props;
  const { x, y, baseline, columns, slotWidth, isInView } = geometry;
  // A stack's foot is zero, which a logarithmic axis cannot hold: it stands at the baseline.
  const stackPlace = {
    at: (value: number) => (y.holds(value) ? y.at(value) : baseline),
    holds: Number.isFinite,
  };
  const isStacked = columns.some((series) => series.stack !== undefined);

  const areaOf = (series: SeriesModel) =>
    series.stack === undefined
      ? areaPath(series.points, x, y, baseline, series.curve)
      : rangePath(
          series.stack.map(({ x: at, from, to }) => ({
            x: at,
            low: from,
            high: to,
          })),
          x,
          stackPlace,
          series.curve,
        );

  const columnOf = (
    series: SeriesModel,
    index: number,
    left: number,
    width: number,
    color: string,
  ): ReactNode => {
    const point = series.points[index];
    const span = series.stack?.[index];
    const value = span === undefined ? point?.y : span.to;
    if (
      point === undefined ||
      value === undefined ||
      value === null ||
      value === span?.from ||
      !y.holds(value) ||
      !x.holds(point.x) ||
      !isInView(point.x)
    ) {
      return null;
    }
    const top = y.at(value);
    const foot = span === undefined ? baseline : stackPlace.at(span.from);
    // The gap is taken from the foot of every column but the first, which stands on the baseline.
    const gap =
      span === undefined || span.from === 0
        ? 0
        : Math.min(STACK_GAP, Math.abs(foot - top) / 2);
    return (
      <path
        key={point.x}
        d={columnPath(
          x.at(point.x) + left,
          width,
          top,
          foot + (top <= foot ? -gap : gap),
          span?.isOutermost ?? true,
        )}
        fill={color}
      />
    );
  };
  return (
    <>
      {drawn
        .filter((series) => series.kind === 'range')
        .map((series) => (
          <g key={series.key} opacity={opacityOf(series)}>
            {zoned(series, props, (color) => (
              <path
                clipPath={clip}
                d={rangePath(series.range, x, y, series.curve)}
                fill={color}
                fillOpacity={RANGE_OPACITY}
              />
            ))}
          </g>
        ))}
      {drawn
        .filter((series) => series.kind === 'area')
        .map((series) => (
          <g key={series.key} opacity={opacityOf(series)}>
            {zoned(series, props, (color) => (
              <path
                clipPath={clip}
                d={areaOf(series)}
                fill={color}
                fillOpacity={
                  series.fillOpacity ??
                  (series.stack === undefined
                    ? AREA_OPACITY
                    : STACKED_AREA_OPACITY)
                }
              />
            ))}
          </g>
        ))}
      {columns.map((series, index) => {
        const place = isStacked
          ? columnPlace(slotWidth, 1, 0)
          : columnPlace(slotWidth, columns.length, index);
        return (
          <g key={series.key} opacity={opacityOf(series)}>
            {zoned(series, props, (color) =>
              series.points.map((_, at) =>
                columnOf(series, at, place.offset, place.width, color),
              ),
            )}
          </g>
        );
      })}
    </>
  );
};
