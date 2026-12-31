import type { Messages } from '../../internal/messages.js';
import {
  type FlowModel,
  type IntervalModel,
  type LaneModel,
  type LaneSeriesModel,
  type MarkerModel,
  type Shown,
  valueAt,
} from './model.js';
import type {
  LaneChartFlowItem,
  LaneChartIntervalItem,
  LaneChartMarkerItem,
  LaneChartTooltipAt,
  LaneChartTooltipItem,
} from './types.js';

type Entry<M, I> = Readonly<{ key: string; model: M; item: I }>;

/** What the chart shows at a time, each with the series it is of. */
export type LanesAt = Readonly<{
  x: number;
  lanes: readonly Entry<LaneModel, LaneChartTooltipItem>[];
  flows: readonly Entry<
    FlowModel,
    LaneChartFlowItem & Readonly<{ fromLane: LaneModel; toLane: LaneModel }>
  >[];
  intervals: readonly Entry<IntervalModel, LaneChartIntervalItem>[];
  markers: readonly Entry<MarkerModel, LaneChartMarkerItem>[];
}>;

/** The value that fills a lane at a time: its own `max`, or the axis'. */
type MaxAt = (lane: LaneModel, x: number) => number | undefined;

/**
 * What the chart shows at a time: each lane's value in force, the flows and markers at exactly that
 * time, and the intervals open then or ending there.
 */
export const lanesAt = (shown: Shown, x: number, maxAt: MaxAt): LanesAt => ({
  x,
  lanes: shown.lanes.map((model) => ({
    key: String(model.order),
    model,
    item: {
      x,
      y: valueAt(model.steps, x),
      max: maxAt(model, x),
      series: model.source,
    },
  })),
  flows: shown.flows.flatMap((model) =>
    model.flows.flatMap(({ datum, from, to }, index) =>
      datum.x === x
        ? [
            {
              key: `${model.key}-${String(index)}`,
              model,
              item: {
                ...datum,
                from: from.source,
                to: to.source,
                fromLane: from,
                toLane: to,
                series: model.source,
              },
            },
          ]
        : [],
    ),
  ),
  intervals: shown.intervals.flatMap((model) =>
    model.intervals.flatMap((datum, index) =>
      datum.start <= x && (datum.end === undefined || x <= datum.end)
        ? [
            {
              key: `${model.key}-${String(index)}`,
              model,
              item: {
                ...datum,
                end: datum.end,
                lane: model.lane?.source,
                series: model.source,
              },
            },
          ]
        : [],
    ),
  ),
  markers: shown.markers.flatMap((model) =>
    model.markers.flatMap((datum, index) =>
      datum.x === x
        ? [
            {
              key: `${model.key}-${String(index)}`,
              model,
              item: {
                ...datum,
                lane: model.lane?.source,
                series: model.source,
              },
            },
          ]
        : [],
    ),
  ),
});

/** The same, as the app's tooltip functions receive it. */
export const forApp = (at: LanesAt): LaneChartTooltipAt => ({
  x: at.x,
  items: at.lanes.map(({ item }) => item),
  flows: at.flows.map(
    ({ item: { fromLane: _from, toLane: _to, ...item } }) => item,
  ),
  intervals: at.intervals.map(({ item }) => item),
  markers: at.markers.map(({ item }) => item),
});

/** A flow, an interval or a marker, in words, with the series whose mark stands beside it. */
export type EventWords = Readonly<{
  key: string;
  model: LaneSeriesModel;
  text: string;
}>;

/** How the chart writes what it shows, one way for the lanes, the tooltip and the table. */
export const laneWriter = ({
  shown,
  yTitle,
  format,
  words,
  noValueText,
}: Readonly<{
  shown: Shown;
  yTitle: string | undefined;
  format: (value: number) => string;
  words: Messages['laneChart'];
  noValueText: string;
}>) => {
  const laneText = (lane: LaneModel) =>
    shown.isLaneShown(lane) ? lane.name : words.hiddenLaneText(lane.name);
  return {
    laneTitle: (lane: LaneModel) =>
      yTitle === undefined ? lane.name : words.laneTitleText(lane.name, yTitle),
    value: ({ y, max }: Pick<LaneChartTooltipItem, 'y' | 'max'>) => {
      if (y === null) {
        return noValueText;
      }
      return max === undefined
        ? format(y)
        : words.ofMaxText(format(y), format(max));
    },
    /** The flows, the intervals and the markers, in that order. */
    events: ({ x, flows, intervals, markers }: LanesAt): EventWords[] => [
      ...flows.map(({ key, model, item }) => ({
        key: `flow-${key}`,
        model,
        text: words.flowText(
          format(item.amount),
          laneText(item.fromLane),
          laneText(item.toLane),
        ),
      })),
      ...intervals.map(({ key, model, item }) => {
        const write =
          item.start === x
            ? words.intervalStartText
            : item.end === x
              ? words.intervalEndText
              : words.intervalOpenText;
        return {
          key: `interval-${key}`,
          model,
          text: write(model.name, item.label),
        };
      }),
      ...markers.map(({ key, model, item }) => ({
        key: `marker-${key}`,
        model,
        text: words.markerText(model.name, item.label),
      })),
    ],
  };
};

export type LaneWriter = ReturnType<typeof laneWriter>;
