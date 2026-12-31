import {
  makeScale,
  positionDomain,
  type Scale,
  zoneOffset,
} from '../../internal/chart/scale.js';
import {
  FOOT_TICK_SPACING,
  LEAST_FOOT_SPACING,
  ticksEvery,
} from '../cartesianchart/geometry.js';
import { isInZoom, type ZoomSpan } from '../cartesianchart/zoomspan.js';
import {
  type LaneModel,
  type Shown,
  type Step,
  stepAt,
  toMax,
} from './model.js';
import { stopsOf } from './stops.js';
import type { LaneChartXAxis, LaneChartYAxis } from './types.js';

/** The band over the first lane, which holds the cursor's and now's labels, in pixels. */
export const HEADER = 20;
/** The least height of a lane, in pixels. */
const LEAST_LANE = 24;
/** The most room over a full lane, in pixels, so it stands clear of the lane above. */
const MOST_ROOM = 12;

/** One lane's place in the plot, in pixels from its top. */
export type LanePlace = Readonly<{
  top: number;
  height: number;
  foot: number;
  middle: number;
  /** Where a value stands: at the foot when it is under the least, at the fill's top when over. */
  at: (value: number) => number;
}>;

export type LaneGeometry = Readonly<{
  x: Scale;
  width: number;
  height: number;
  /** Where the first lane starts. */
  top: number;
  xTicks: readonly number[];
  /** Where the cursor and the crosshair stop, in the stretch in view. */
  stops: readonly number[];
  /** The stretch of time in view. */
  from: number;
  to: number;
  /** Where the last values and the open intervals stop: at `now`, or the end of what is in view. */
  end: number;
  laneHeight: number;
  places: ReadonlyMap<LaneModel, LanePlace>;
}>;

/** The least height of a plot with some lanes, in pixels. */
export const leastPlotHeight = (laneCount: number) =>
  HEADER + laneCount * LEAST_LANE;

/** The greatest value in force within a stretch: at its start, and at each step in it. */
const greatestIn = (steps: readonly Step[], from: number, to: number) => {
  let greatest = Number.NEGATIVE_INFINITY;
  for (
    let index = Math.max(0, stepAt(steps, from));
    index < steps.length;
    index += 1
  ) {
    const step = steps[index];
    if (step === undefined || step.x > to) {
      break;
    }
    greatest = Math.max(greatest, step.y ?? Number.NEGATIVE_INFINITY);
  }
  return greatest;
};

/**
 * The chart's measurements: time across the plot, over the data's stretch, the app's own ends or
 * the range zoomed into, and the lanes shown sharing its height under the header band. Every lane
 * has one scale, from the axis' least to the greatest `max` in view, or else the greatest value in
 * view, but for a lane with a `max` of its own.
 */
export const laneGeometry = ({
  shown,
  xAxis,
  yAxis,
  now,
  zoom,
  width,
  height,
  isRightToLeft,
}: Readonly<{
  shown: Shown;
  xAxis: LaneChartXAxis | undefined;
  yAxis: LaneChartYAxis | undefined;
  now: number | undefined;
  zoom: ZoomSpan | undefined;
  width: number;
  height: number;
  isRightToLeft: boolean;
}>): LaneGeometry => {
  const type = xAxis?.type ?? 'linear';
  const timeZone = xAxis?.timeZone ?? 'UTC';
  const all = stopsOf(shown, now);
  const ends = [all[0], all.at(-1), now].filter((x) => x !== undefined);
  const domain =
    zoom === undefined
      ? positionDomain({
          type,
          positions: ends,
          slot: 0,
          min: xAxis?.min,
          max: xAxis?.max,
        })
      : ([zoom.from, zoom.to] as const);
  const [from, to] = domain;
  const x = makeScale({
    type,
    domain,
    range: isRightToLeft ? [width, 0] : [0, width],
    timeZone,
  });
  const labels = type === 'datetime' ? 'time' : 'other';

  const least = yAxis?.min ?? 0;
  const laneHeight = (height - HEADER) / Math.max(1, shown.lanes.length);
  const fill = laneHeight - Math.min(MOST_ROOM, laneHeight * 0.2);
  const sharedMax = toMax(yAxis?.max);
  /** What fills a lane: the greatest maximum in force in view, or else the greatest value. */
  const topOf = (
    max: readonly Step[] | undefined,
    lanes: readonly LaneModel[],
  ) => {
    const given = greatestIn(max ?? [], from, to);
    return given > least
      ? given
      : Math.max(
          least + 1,
          ...lanes.map((lane) => greatestIn(lane.steps, from, to)),
        );
  };
  const sharedTop = topOf(
    sharedMax,
    shown.lanes.filter((lane) => lane.max === undefined),
  );
  const places = shown.lanes.map((lane, index) => {
    const top = HEADER + index * laneHeight;
    const foot = top + laneHeight;
    const greatest =
      lane.max === undefined ? sharedTop : topOf(lane.max, [lane]);
    return [
      lane,
      {
        top,
        height: laneHeight,
        foot,
        middle: top + laneHeight / 2,
        at: (value: number) =>
          foot -
          Math.min(1, Math.max(0, (value - least) / (greatest - least))) * fill,
      },
    ] as const;
  });
  return {
    x,
    width,
    height,
    top: HEADER,
    xTicks: ticksEvery(
      x,
      xAxis?.tickInterval,
      Math.max(2, Math.floor(width / FOOT_TICK_SPACING[labels])),
      LEAST_FOOT_SPACING[labels],
      type === 'datetime' ? zoneOffset(timeZone) : undefined,
    ),
    stops: all.filter((stop) => isInZoom({ from, to }, stop)),
    from,
    to,
    end: now === undefined ? to : Math.min(now, to),
    laneHeight,
    places: new Map(places),
  };
};
