import type { LaneGeometry } from './geometry.js';
import type { IntervalModel } from './model.js';

/** The most rows of brackets a lane has. */
const MOST_ROWS = 3;

/** An interval on a lane, placed: its row from the top, and its ends in time. */
export type Bracket = Readonly<{
  key: string;
  series: IntervalModel;
  row: number;
  from: number;
  to: number;
  /** Whether each end is the interval's own, and not where the view cuts it, or `now`. */
  hasStart: boolean;
  hasEnd: boolean;
  /** How many more overlap it than there are rows for. */
  more: number;
}>;

/**
 * A lane's intervals in view as brackets, in series order and then by their starts, each in the
 * highest row where it overlaps none. One with no row left is counted on the last row's bracket
 * that it overlaps.
 */
export const bracketsOf = (
  series: readonly IntervalModel[],
  { from, to, end }: Pick<LaneGeometry, 'from' | 'to' | 'end'>,
): readonly Bracket[] => {
  const placed: Bracket[] = [];
  for (const model of series) {
    const inView = model.intervals
      .map((datum, index) => ({
        key: `${model.key}-${String(index)}`,
        start: datum.start,
        stop: datum.end === undefined ? end : Math.min(datum.end, end),
        isEnded: datum.end !== undefined && datum.end <= end,
      }))
      .filter(({ start, stop }) => stop >= from && start <= to)
      .sort((a, b) => a.start - b.start);
    for (const { key, start, stop, isEnded } of inView) {
      const overlapping = placed.filter(
        (other) => other.from < stop && start < other.to,
      );
      const row = Array.from({ length: MOST_ROWS }, (_, index) => index).find(
        (index) => overlapping.every((other) => other.row !== index),
      );
      if (row === undefined) {
        const under = overlapping.filter(
          (other) => other.row === MOST_ROWS - 1,
        );
        const last = under.at(-1);
        if (last !== undefined) {
          placed[placed.indexOf(last)] = { ...last, more: last.more + 1 };
        }
        continue;
      }
      placed.push({
        key,
        series: model,
        row,
        from: Math.max(start, from),
        to: stop,
        hasStart: start >= from,
        hasEnd: isEnded,
        more: 0,
      });
    }
  }
  return placed;
};
