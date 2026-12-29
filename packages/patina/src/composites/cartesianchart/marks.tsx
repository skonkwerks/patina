import type { ReactNode } from 'react';

import type { DashStyle } from '../../internal/chart/dash.js';
import { zoneRegions } from '../../internal/chart/zones.js';
import type { ChartGeometry } from './geometry.js';
import type { SeriesModel, ZoneModel } from './model.js';

/** A line's width. */
export const LINE_WIDTH = 2;
/** A dot's radius inside its ring, and the ring's width. */
export const DOT_RADIUS = 4;
export const RING_WIDTH = 2;
/** How faint the other series are while one is highlighted. */
export const DIMMED = 0.2;
/** A column's rounded end. */
const COLUMN_RADIUS = 4;
/** The washes of an area, and of a band behind its lines. */
export const AREA_OPACITY = 0.1;
export const RANGE_OPACITY = 0.12;

/** What the fills and the lines draw from. */
export type MarksProps = Readonly<{
  geometry: ChartGeometry;
  /** The series to draw, in their order: thresholds are drawn on their own. */
  drawn: readonly SeriesModel[];
  width: number;
  height: number;
  opacityOf: (series: SeriesModel) => number;
  /** A prefix for the clip paths' ids, unique on the page. */
  idPrefix: string;
}>;

/**
 * A column's outline: square at its baseline, its data end rounded, up or down from the baseline.
 */
export const columnPath = (
  left: number,
  width: number,
  top: number,
  baseline: number,
) => {
  const height = Math.abs(baseline - top);
  const radius = Math.min(COLUMN_RADIUS, width / 2, height);
  const right = left + width;
  const [r, l, t, b] = [radius, left, top, baseline].map(String);
  const sweep = top <= baseline ? 1 : 0;
  const edge = String(top <= baseline ? top + radius : top - radius);
  return `M${l},${b}V${edge}A${r},${r} 0 0 ${String(sweep)} ${String(left + radius)},${t}H${String(right - radius)}A${r},${r} 0 0 ${String(sweep)} ${String(right)},${edge}V${b}Z`;
};

/**
 * A series' drawing, once in its own style, or once per zone, each clipped to its zone's stretch
 * along the zone's axis, in the zone's color and dash.
 */
export const zoned = (
  series: SeriesModel,
  { geometry, width, height, idPrefix }: MarksProps,
  draw: (color: string, dash: DashStyle) => ReactNode,
) => {
  if (series.zones.length === 0) {
    return draw(series.color, series.dash);
  }
  const isAlongX = series.zoneAxis === 'x';
  return zoneRegions<ZoneModel>(
    series.zones.map((zone) => ({
      ...(zone.value === undefined ? {} : { value: zone.value }),
      style: zone,
    })),
    isAlongX ? geometry.x : geometry.y,
    isAlongX ? width : height,
  ).map((region, index) => {
    const id = `${idPrefix}-${series.key.replace(/[^\w-]/g, '_')}-zone-${String(index)}`;
    const span = region.to - region.from;
    return (
      <g key={id}>
        <clipPath id={id}>
          {isAlongX ? (
            <rect
              x={region.from}
              y={-height}
              width={span}
              height={height * 3}
            />
          ) : (
            <rect x={-width} y={region.from} width={width * 3} height={span} />
          )}
        </clipPath>
        <g clipPath={`url(#${id})`}>
          {draw(
            region.style?.color ?? series.color,
            region.style?.dash ?? series.dash,
          )}
        </g>
      </g>
    );
  });
};
