import {
  type CrosshairKey,
  crosshairPositions,
  crosshairStep,
} from '../../internal/chart/positions.js';
import { lastIndexAt, type Shown } from './model.js';

/**
 * Every time something changes among the series drawn, once each and in order: a lane's value, a
 * flow, an interval's start or end, a marker. It is where the cursor and the crosshair stop. An
 * interval still open at `now` has no end yet.
 */
export const stopsOf = (shown: Shown, now: number | undefined) =>
  crosshairPositions([
    ...shown.lanes.flatMap((lane) => lane.steps.map((step) => step.x)),
    ...shown.flows.flatMap((series) =>
      series.flows.map(({ datum }) => datum.x),
    ),
    ...shown.intervals.flatMap((series) =>
      series.intervals.flatMap(({ start, end }) =>
        end === undefined || (now !== undefined && end > now)
          ? [start]
          : [start, end],
      ),
    ),
    ...shown.markers.flatMap((series) => series.markers.map(({ x }) => x)),
  ]);

/** The index of the last stop at or before a time; -1 before the first. */
export const stopInEffect = (stops: readonly number[], x: number) =>
  lastIndexAt(stops.length, (index) => stops[index] ?? Infinity, x);

/** A key pressed on the plot, as the keys that follow time: Down goes forward in it, Up back. */
const alongTime = (
  key: string,
  isRightToLeft: boolean,
): CrosshairKey | undefined => {
  switch (key) {
    case 'ArrowDown':
      return isRightToLeft ? 'ArrowLeft' : 'ArrowRight';
    case 'ArrowUp':
      return isRightToLeft ? 'ArrowRight' : 'ArrowLeft';
    case 'ArrowLeft':
    case 'ArrowRight':
    case 'Home':
    case 'End':
    case 'PageUp':
    case 'PageDown':
      return key;
    default:
      return undefined;
  }
};

/**
 * The stop a key moves to, from a time, or from none (`undefined`): the next or the last one, the
 * first, or a tenth of them along. From a time between two stops, whose values are the earlier
 * one's, back goes to the stop before that. `undefined` for any other key, and where there is no
 * stop to go to.
 */
export const stopAfterKey = (
  stops: readonly number[],
  from: number | undefined,
  pressed: string,
  isRightToLeft: boolean,
): number | undefined => {
  const key = alongTime(pressed, isRightToLeft);
  if (key === undefined) {
    return undefined;
  }
  if (from === undefined) {
    return stops[crosshairStep(-1, stops.length, key, isRightToLeft)];
  }
  const index = stopInEffect(stops, from);
  if (index < 0 && key !== 'Home' && key !== 'End') {
    // Before every stop there is nothing further back.
    const isForward =
      key === 'PageDown' ||
      key === (isRightToLeft ? 'ArrowLeft' : 'ArrowRight');
    return isForward ? stops[0] : undefined;
  }
  const isBack = key === (isRightToLeft ? 'ArrowRight' : 'ArrowLeft');
  if (index === 0 && isBack && stops[0] !== from) {
    return undefined;
  }
  return stops[crosshairStep(index, stops.length, key, isRightToLeft)];
};

/** Whether a key is one that moves along the plot, so the page does not scroll by it. */
export const isStopKey = (key: string) => alongTime(key, false) !== undefined;
