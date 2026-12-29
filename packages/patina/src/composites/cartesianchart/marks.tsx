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
  opacityOf: (series: SeriesModel) => number;
  /** The clip that ends a line at the ends of the stretch the chart is zoomed into, a `url()`. */
  clip: string | undefined;
  /** A prefix for the clip paths' ids, unique on the page. */
  idPrefix: string;
}>;

/** The wash of a stacked area, stronger: it is a part of a whole, with nothing drawn behind it. */
export const STACKED_AREA_OPACITY = 0.3;
/** The gap between two columns of a stack, in pixels. */
export const STACK_GAP = 2;

/**
 * A column's outline: square at its baseline, its data end rounded, up or down from the baseline;
 * square at both ends when another column of its stack stands past it.
 */
export const columnPath = (
  left: number,
  width: number,
  top: number,
  baseline: number,
  isRounded = true,
) => {
  const height = Math.abs(baseline - top);
  const radius = isRounded ? Math.min(COLUMN_RADIUS, width / 2, height) : 0;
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
  { geometry, idPrefix }: MarksProps,
  draw: (color: string, dash: DashStyle) => ReactNode,
) => {
  if (series.zones.length === 0) {
    return draw(series.color, series.dash);
  }
  const { along, across } = geometry;
  const isAlongX = series.zoneAxis === 'x';
  return zoneRegions<ZoneModel>(
    series.zones.map((zone) => ({
      ...(zone.value === undefined ? {} : { value: zone.value }),
      style: zone,
    })),
    isAlongX ? geometry.x : geometry.y,
    isAlongX ? along : across,
  ).map((region, index) => {
    const id = `${idPrefix}-${series.key.replace(/[^\w-]/g, '_')}-zone-${String(index)}`;
    const span = region.to - region.from;
    return (
      <g key={id}>
        <clipPath id={id}>
          {isAlongX ? (
            <rect
              x={region.from}
              y={-across}
              width={span}
              height={across * 3}
            />
          ) : (
            <rect x={-along} y={region.from} width={along * 3} height={span} />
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
