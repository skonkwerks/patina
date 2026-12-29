import type { Scale } from './scale.js';

/** A zone as a series gives it: the value it runs up to, `undefined` for the rest of the axis. */
export type ZoneInput<Style> = Readonly<{ value?: number; style: Style }>;

/** A stretch of the plot drawn in one style, as pixels along the zone's axis. */
export type ZoneRegion<Style> = Readonly<{
  /** The region's start and end along the axis, the smaller first. */
  from: number;
  to: number;
  /** The zone's style, or `undefined` where no zone applies and the series' own style holds. */
  style: Style | undefined;
}>;

/**
 * The plot's stretches along an axis, one per zone, in Highcharts' sense: each zone runs from the
 * previous zone's value up to its own, the first from the axis' start, and a zone with no value to
 * the axis' end. Past the last zone's value, the series' own style holds. Each stretch is in
 * pixels, clamped to the plot, so a chart clips one drawing of the series to each.
 */
export const zoneRegions = <Style>(
  zones: readonly ZoneInput<Style>[],
  scale: Scale,
  length: number,
): readonly ZoneRegion<Style>[] => {
  const clamp = (pixel: number) => Math.min(length, Math.max(0, pixel));
  const [start, end] = scale.domain;
  const pixelOf = (value: number) =>
    clamp(scale.at(Math.min(end, Math.max(start, value))));
  const regions: ZoneRegion<Style>[] = [];
  let from = start;
  for (const zone of zones) {
    const to = zone.value ?? end;
    if (to > from) {
      const a = pixelOf(from);
      const b = pixelOf(to);
      regions.push({
        from: Math.min(a, b),
        to: Math.max(a, b),
        style: zone.style,
      });
    }
    from = Math.max(from, to);
    if (zone.value === undefined) {
      return regions;
    }
  }
  if (end > from) {
    const a = pixelOf(from);
    const b = pixelOf(end);
    regions.push({
      from: Math.min(a, b),
      to: Math.max(a, b),
      style: undefined,
    });
  }
  return regions;
};

/**
 * The zone a value falls in, as Highcharts finds it: the first whose value the value is below, or
 * the first with no value; `undefined` past the last zone's value, where the series' own style
 * holds. A dot at a point takes its zone's color, as the line through it does.
 */
export const zoneAt = <Style>(
  zones: readonly ZoneInput<Style>[],
  value: number,
): Style | undefined =>
  zones.find((zone) => zone.value === undefined || value < zone.value)?.style;
