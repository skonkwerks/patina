import type { DashStyle } from '../../internal/chart/dash.js';
import { PALETTE_SIZE } from '../cartesianchart/model.js';
import type { CartesianChartMarkerSymbol } from '../cartesianchart/types.js';
import type {
  LaneChartFlowSeries,
  LaneChartIntervalSeries,
  LaneChartLaneSeries,
  LaneChartMarkerSeries,
  LaneChartSeries,
  LaneChartStep,
} from './types.js';

/** A value in force from `x`; `null` where it is unknown. */
export type Step = Readonly<{ x: number; y: number | null }>;

type Base = Readonly<{
  /** What `visibleSeries` names it by: its `id`, or its name. */
  key: string;
  name: string;
  color: string;
}>;

export type LaneModel = Base &
  Readonly<{
    kind: 'lane';
    /** Its place among the lanes, those hidden included. */
    order: number;
    /** In order, once for each x, none after `now`. */
    steps: readonly Step[];
    /** Its own `max`, as steps. */
    max: readonly LaneChartStep[] | undefined;
    source: LaneChartLaneSeries;
  }>;

type FlowDatum = LaneChartFlowSeries['data'][number];
type IntervalDatum = LaneChartIntervalSeries['data'][number];
type MarkerDatum = LaneChartMarkerSeries['data'][number];

/** An amount that moved, with the lanes it names. */
export type FlowModel = Base &
  Readonly<{
    kind: 'flow';
    flows: readonly Readonly<{
      datum: FlowDatum;
      from: LaneModel;
      to: LaneModel;
    }>[];
    source: LaneChartFlowSeries;
  }>;

export type IntervalModel = Base &
  Readonly<{
    kind: 'interval';
    lane: LaneModel | undefined;
    dash: DashStyle;
    intervals: readonly IntervalDatum[];
    source: LaneChartIntervalSeries;
  }>;

export type MarkerModel = Base &
  Readonly<{
    kind: 'marker';
    lane: LaneModel | undefined;
    symbol: CartesianChartMarkerSymbol;
    markers: readonly MarkerDatum[];
    source: LaneChartMarkerSeries;
  }>;

export type LaneSeriesModel =
  LaneModel | FlowModel | IntervalModel | MarkerModel;

/** Whether a series has no color of its own or of its lane's, and takes the text's quieter one. */
export const isQuiet = (model: LaneSeriesModel) =>
  model.kind !== 'flow' && model.color === 'currentColor';

/** The index of the last of `count` ordered places at or before an x; -1 before the first. */
export const lastIndexAt = (
  count: number,
  placeOf: (index: number) => number,
  x: number,
) => {
  let low = 0;
  let high = count;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (placeOf(middle) <= x) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  return low - 1;
};

/** The index of the step in force at an x; -1 before the first. */
export const stepAt = (steps: readonly Step[], x: number) =>
  lastIndexAt(steps.length, (index) => steps[index]?.x ?? Infinity, x);

/** The value in force at an x: `null` before the first step, or where it is unknown. */
export const valueAt = (steps: readonly Step[], x: number) =>
  steps[stepAt(steps, x)]?.y ?? null;

/** Steps in order, the last of those at one x alone, with whether they were given in order. */
const inOrder = <S extends Step>(given: readonly S[]) => {
  const finite = given.filter((step) => Number.isFinite(step.x));
  const isSorted = finite.every(
    (step, index) => index === 0 || (finite[index - 1]?.x ?? step.x) <= step.x,
  );
  // The sort is stable, so steps at one x keep the order given.
  const sorted = isSorted ? finite : [...finite].sort((a, b) => a.x - b.x);
  return {
    isSorted,
    steps: sorted.filter((step, index) => sorted[index + 1]?.x !== step.x),
  };
};

/** A `max` as steps in order: a number is one that has always been in force. */
export const toMax = (
  max: number | readonly LaneChartStep[] | undefined,
): readonly LaneChartStep[] | undefined =>
  typeof max === 'number'
    ? [{ x: Number.NEGATIVE_INFINITY, y: max }]
    : max && inOrder(max.filter((step) => Number.isFinite(step.y))).steps;

const keyOf = (series: LaneChartSeries) => series.id ?? series.name;

/**
 * The series as the chart draws them, and what the app should know of them. Each lane without a
 * color takes the palette's next one, never repeated: a ninth is drawn in the text's quieter color.
 * What names a lane the chart does not have is left out, as is anything after `now`.
 */
export const toLaneModels = (
  series: readonly LaneChartSeries[],
  now: number | undefined,
  min: number,
): Readonly<{
  models: readonly LaneSeriesModel[];
  warnings: readonly string[];
}> => {
  const warnings: string[] = [];
  const warn = (text: string) => warnings.push(`LaneChart: ${text}`);
  const isPast = (x: number) => now !== undefined && x > now;
  const seen = new Set<string>();
  for (const each of series) {
    if (seen.has(keyOf(each))) {
      warn(`two series have the id "${keyOf(each)}".`);
    }
    seen.add(keyOf(each));
  }

  let slot = 0;
  const lanes = new Map<LaneChartSeries, LaneModel>();
  const laneByKey = new Map<string, LaneModel>();
  for (const each of series) {
    if (each.type !== 'lane') {
      continue;
    }
    const key = keyOf(each);
    slot += each.color === undefined ? 1 : 0;
    if (each.color === undefined && slot > PALETTE_SIZE) {
      warn(`"${key}" is past the palette's eight colors; give it a color.`);
    }
    const { steps, isSorted } = inOrder(
      // A value that is no number is unknown, so it cannot take the other lanes' scale with it.
      each.data.map(({ x, y }) => ({
        x,
        y: y !== null && Number.isFinite(y) ? y : null,
      })),
    );
    if (!isSorted) {
      warn(`"${key}" has points out of order.`);
    }
    const past = steps.filter((step) => !isPast(step.x));
    if (past.length < steps.length) {
      warn(`"${key}" has points after \`now\`, which are not drawn.`);
    }
    if (past.some((step) => step.y !== null && step.y < min)) {
      warn(`"${key}" has values under \`yAxis.min\`, drawn at it.`);
    }
    const model: LaneModel = {
      kind: 'lane',
      order: lanes.size,
      key,
      name: each.name,
      color:
        each.color ??
        (slot <= PALETTE_SIZE
          ? `var(--patina-clr-chart-${String(slot)})`
          : 'currentColor'),
      steps: past,
      max: toMax(each.max),
      source: each,
    };
    lanes.set(each, model);
    if (!laneByKey.has(key)) {
      laneByKey.set(key, model);
    }
  }

  const laneNamed = (key: string, by: string) => {
    const lane = laneByKey.get(key);
    if (lane === undefined) {
      warn(`"${by}" names the lane "${key}", which the chart does not have.`);
    } else if (lane.source.id === undefined) {
      warn(`"${by}" names the lane "${key}" by its name; give it an id.`);
    }
    return lane;
  };
  const drawn = <T>(
    key: string,
    items: readonly T[],
    at: (item: T) => number,
  ) => {
    const kept = items.filter((item) => !isPast(at(item)));
    if (kept.length < items.length) {
      warn(`"${key}" has items after \`now\`, which are not drawn.`);
    }
    return kept.filter((item) => Number.isFinite(at(item)));
  };

  const models = series.flatMap((each): readonly LaneSeriesModel[] => {
    const base = { key: keyOf(each), name: each.name };
    if (each.type === 'lane') {
      const lane = lanes.get(each);
      return lane === undefined ? [] : [lane];
    }
    if (each.type === 'flow') {
      const flows = drawn(base.key, each.data, (flow) => flow.x).flatMap(
        (datum) => {
          const from = laneNamed(datum.from, base.key);
          const to = laneNamed(datum.to, base.key);
          if (from !== undefined && from === to) {
            warn(`"${base.key}" has a flow from "${datum.from}" to itself.`);
          }
          return from === undefined || to === undefined || from === to
            ? []
            : [{ datum, from, to }];
        },
      );
      return [
        {
          ...base,
          kind: 'flow',
          color: each.color ?? 'currentColor',
          flows,
          source: each,
        },
      ];
    }
    const lane =
      each.lane === undefined ? undefined : laneNamed(each.lane, base.key);
    if (each.lane !== undefined && lane === undefined) {
      return [];
    }
    const color = each.color ?? lane?.color ?? 'currentColor';
    return each.type === 'interval'
      ? [
          {
            ...base,
            kind: 'interval',
            color,
            lane,
            dash: each.dashStyle ?? 'Dash',
            intervals: drawn(base.key, each.data, (one) => one.start),
            source: each,
          },
        ]
      : [
          {
            ...base,
            kind: 'marker',
            color,
            lane,
            symbol: each.marker?.symbol ?? 'circle',
            markers: drawn(base.key, each.data, (one) => one.x),
            source: each,
          },
        ];
  });
  return { models, warnings: [...new Set(warnings)] };
};

/** The series drawn: of those shown, each lane, and what is not hidden with its lane. */
export type Shown = Readonly<{
  lanes: readonly LaneModel[];
  /** The flows between two lanes of which one is shown at least. */
  flows: readonly FlowModel[];
  intervals: readonly IntervalModel[];
  markers: readonly MarkerModel[];
  isLaneShown: (lane: LaneModel) => boolean;
}>;

export const shownOf = (
  models: readonly LaneSeriesModel[],
  visible: ReadonlySet<string>,
): Shown => {
  const isLaneShown = (lane: LaneModel) => visible.has(lane.key);
  const shown = models.filter((model) => visible.has(model.key));
  const lanes = shown.filter((model) => model.kind === 'lane');
  // With no lane there is no plot for the rest to stand in.
  const others = lanes.length === 0 ? [] : shown;
  const isWithLane = (model: IntervalModel | MarkerModel) =>
    model.lane === undefined || isLaneShown(model.lane);
  return {
    lanes,
    flows: others
      .filter((model) => model.kind === 'flow')
      .map((model) => ({
        ...model,
        flows: model.flows.filter(
          ({ from, to }) => isLaneShown(from) || isLaneShown(to),
        ),
      })),
    intervals: others
      .filter((model) => model.kind === 'interval')
      .filter(isWithLane),
    markers: others
      .filter((model) => model.kind === 'marker')
      .filter(isWithLane),
    isLaneShown,
  };
};

/** Whether a series is drawn: shown, and not hidden with its lane. */
export const isDrawnSeries = (shown: Shown, key: string) =>
  [...shown.lanes, ...shown.flows, ...shown.intervals, ...shown.markers].some(
    (model) => model.key === key,
  );
