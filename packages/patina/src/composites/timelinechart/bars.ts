import type { TimelineGeometry } from './geometry.js';
import type { RowModel } from './model.js';
import type { Band, Stop } from './stops.js';

const LEAST_WIDTH = 3;
const RADIUS = 4;
/** A bar's share of its row's height. */
const BAR_SHARE = 0.375;

export type Bar = Readonly<{
  left: number;
  right: number;
  /** From its row's top. */
  top: number;
  height: number;
  isLeftCut: boolean;
  isRightCut: boolean;
  /** Where it ends in time; `undefined` where the plot's edge cuts it. */
  endX: number | undefined;
}>;

/**
 * A row's bar in the plot, cut at the edges of the range. One too short to see is drawn a few
 * pixels wide, on the side time runs to, or into the plot at its end. A row without a start has
 * none.
 */
export const barOf = (
  row: RowModel,
  { x, from, to }: Pick<TimelineGeometry, 'x' | 'from' | 'to'>,
  rowHeight: number,
): Bar | undefined => {
  if (!Number.isFinite(row.from)) {
    return undefined;
  }
  const isReversed = x.at(to) < x.at(from);
  const least = Math.min(x.at(from), x.at(to));
  const greatest = Math.max(x.at(from), x.at(to));
  const [isStartCut, isEndCut] = [row.from < from, row.to > to];
  const place = (time: number) => x.at(Math.min(to, Math.max(from, time)));
  const [start, end] = [place(row.from), place(row.to)];
  let left = Math.min(start, end);
  let right = Math.max(start, end);
  if (right - left < LEAST_WIDTH) {
    if (isReversed) {
      left = right - LEAST_WIDTH;
    } else {
      right = left + LEAST_WIDTH;
    }
    const shift = Math.max(0, least - left) - Math.max(0, right - greatest);
    left += shift;
    right += shift;
  }
  const height = Math.round(rowHeight * BAR_SHARE);
  return {
    left,
    right,
    top: (rowHeight - height) / 2,
    height,
    isLeftCut: isReversed ? isEndCut : isStartCut,
    isRightCut: isReversed ? isStartCut : isEndCut,
    endX: isEndCut ? undefined : isReversed ? left : right,
  };
};

/** A bar's fill, and its border, which has no line where the plot's edge cuts the bar. */
export const barPaths = (bar: Bar, top: number) => {
  const { isLeftCut, isRightCut } = bar;
  const left = bar.left + (isLeftCut ? 0 : 0.5);
  const right = bar.right - (isRightCut ? 0 : 0.5);
  const y = top + bar.top + 0.5;
  const foot = y + bar.height - 1;
  const radius = Math.min(RADIUS, (right - left) / 2, (foot - y) / 2);
  const [a, b] = [isLeftCut ? 0 : radius, isRightCut ? 0 : radius];
  const arc = (toX: number, toY: number) =>
    `A${String(radius)},${String(radius)},0,0,1,${String(toX)},${String(toY)}`;
  const atRight = isRightCut
    ? undefined
    : `${arc(right, y + b)}V${String(foot - b)}${arc(right - b, foot)}`;
  const atLeft = isLeftCut
    ? undefined
    : `${arc(left, foot - a)}V${String(y + a)}${arc(left + a, y)}`;
  const start = `M${String(left + a)},${String(y)}H${String(right - b)}`;
  const back = `H${String(left + a)}`;
  return {
    fill: `${start}${atRight ?? `V${String(foot)}`}${back}${atLeft ?? ''}Z`,
    edge: `${start}${atRight ?? `M${String(right)},${String(foot)}`}${back}${atLeft ?? ''}`,
  };
};

/** Where a stop's tooltip stands along the plot. */
export const anchorX = (
  band: Band,
  stop: Stop,
  geometry: TimelineGeometry,
  /** Where the pointer came to it. */
  enteredX: number | undefined,
) => {
  if (stop.kind !== 'span') {
    return geometry.x.at(stop.at);
  }
  if (enteredX !== undefined) {
    return Math.min(geometry.width, Math.max(0, enteredX));
  }
  const bar = band.row && barOf(band.row, geometry, 0);
  return bar === undefined
    ? geometry.x.at(stop.place)
    : (bar.left + bar.right) / 2;
};
