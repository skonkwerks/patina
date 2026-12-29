/** A line's dash pattern, in Highcharts' names, as Cloudscape's charts take it. */
export type DashStyle =
  | 'Solid'
  | 'ShortDash'
  | 'ShortDot'
  | 'ShortDashDot'
  | 'ShortDashDotDot'
  | 'Dot'
  | 'Dash'
  | 'LongDash'
  | 'DashDot'
  | 'LongDashDot'
  | 'LongDashDotDot';

/** Each pattern's dashes and spaces, in line widths, as Highcharts defines them. */
const PATTERNS: Readonly<Record<DashStyle, readonly number[]>> = {
  Solid: [],
  ShortDash: [3, 1],
  ShortDot: [1, 1],
  ShortDashDot: [3, 1, 1, 1],
  ShortDashDotDot: [3, 1, 1, 1, 1, 1],
  Dot: [1, 3],
  Dash: [4, 3],
  LongDash: [8, 3],
  DashDot: [4, 3, 1, 3],
  LongDashDot: [8, 3, 1, 3],
  LongDashDotDot: [8, 3, 1, 3, 1, 3],
};

/**
 * The SVG `stroke-dasharray` of a pattern for a line of a width, `undefined` for a solid line. A
 * line's round caps reach half its width past each dash, so each dash is drawn a width shorter and
 * each space a width longer, which keeps a dot round and the pattern's rhythm Highcharts' own.
 */
export const dashArray = (style: DashStyle, width: number) => {
  const pattern = PATTERNS[style];
  if (pattern.length === 0) {
    return undefined;
  }
  return pattern
    .map((length, index) =>
      index % 2 === 0
        ? Math.max(0.001, (length - 1) * width)
        : (length + 1) * width,
    )
    .join(' ');
};
