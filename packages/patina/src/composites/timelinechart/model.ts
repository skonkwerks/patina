import type { DashStyle } from '../../internal/chart/dash.js';
import { PALETTE_SIZE } from '../cartesianchart/model.js';
import type { CartesianChartMarkerSymbol } from '../cartesianchart/types.js';
import type {
  TimelineChartEvent,
  TimelineChartEventSeries,
  TimelineChartProps,
  TimelineChartSeries,
  TimelineChartSpan,
  TimelineChartSpanSeries,
  TimelineChartThresholdSeries,
} from './types.js';

type Base = Readonly<{
  /** What `visibleSeries` names it by: its `id`, or its name. */
  key: string;
  name: string;
  color: string;
}>;

/** One row, measured. */
export type RowModel = Readonly<{
  id: string;
  series: SpanModel;
  data: TimelineChartSpan;
  /** Where its bar starts and ends; `NaN` for a start not known. An open one ends at `now`. */
  from: number;
  to: number;
  isOpen: boolean;
  /** `NaN` without a start. */
  duration: number;
  /** How long it should take, if it has a target. */
  target: number | undefined;
  isOverTarget: boolean;
}>;

export type SpanModel = Base &
  Readonly<{ kind: 'span'; source: TimelineChartSpanSeries }>;

export type EventModel = Base &
  Readonly<{
    kind: 'event';
    symbol: CartesianChartMarkerSymbol;
    events: readonly Readonly<{ key: string; data: TimelineChartEvent }>[];
    source: TimelineChartEventSeries;
  }>;

export type ThresholdModel = Base &
  Readonly<{
    kind: 'threshold';
    value: number;
    dash: DashStyle;
    source: TimelineChartThresholdSeries;
  }>;

export type TimelineSeriesModel = SpanModel | EventModel | ThresholdModel;

export type TimelineModel = Readonly<{
  series: readonly TimelineSeriesModel[];
  /** Every row, in the order drawn, those of hidden series included. */
  rows: readonly RowModel[];
  warnings: readonly string[];
}>;

/** Whether a series has no color of its own, and takes the text's quieter one. */
export const isQuiet = (model: TimelineSeriesModel) =>
  model.color === 'currentColor';

const keyOf = (series: TimelineChartSeries) => series.id ?? series.name;

const measure = (
  data: TimelineChartSpan,
  series: SpanModel,
  now: number,
  target: TimelineChartProps['target'],
): RowModel => {
  const isOpen = data.end === null;
  const end = data.end ?? now;
  // An open row that starts after `now`, by a clock that runs ahead, has only just started.
  const from = isOpen && data.start > now ? now : data.start;
  const own = data.target === undefined ? target?.after : data.target;
  const after = target === undefined || own === null ? undefined : own;
  const duration = Math.max(0, end - from);
  return {
    id: data.id,
    series,
    data,
    from,
    to: Number.isFinite(from) ? Math.max(from, end) : end,
    isOpen,
    duration,
    target: after,
    isOverTarget: after !== undefined && duration > after,
  };
};

/**
 * The series as the chart draws them, every row measured, and what the app should know of them.
 * Spans and events without a color take the palette's next one, never repeated: a ninth is drawn in
 * the text's quieter color. A row whose `id` came before, or whose end is not known, is left out.
 */
export const toTimelineModel = ({
  series,
  rowOrder,
  now,
  target,
}: Readonly<{
  series: readonly TimelineChartSeries[];
  rowOrder: TimelineChartProps['rowOrder'];
  now: number;
  target: TimelineChartProps['target'];
}>): TimelineModel => {
  const warnings: string[] = [];
  const warn = (text: string) => warnings.push(`TimelineChart: ${text}`);
  const keys = new Set<string>();
  const ids = new Set<string>();
  const rows: RowModel[] = [];
  let slot = 0;

  const models = series.map((each): TimelineSeriesModel => {
    const key = keyOf(each);
    if (keys.has(key)) {
      warn(`two series have the id "${key}".`);
    }
    keys.add(key);
    if (each.type === 'x-threshold') {
      return {
        kind: 'threshold',
        key,
        name: each.name,
        color: each.color ?? 'currentColor',
        value: each.value,
        dash: each.dashStyle ?? 'Dash',
        source: each,
      };
    }
    slot += each.color === undefined ? 1 : 0;
    if (each.color === undefined && slot > PALETTE_SIZE) {
      warn(`"${key}" is past the palette's eight colors; give it a color.`);
    }
    const base = {
      key,
      name: each.name,
      color:
        each.color ??
        (slot <= PALETTE_SIZE
          ? `var(--patina-clr-chart-${String(slot)})`
          : 'currentColor'),
    };
    if (each.type === 'event') {
      return {
        ...base,
        kind: 'event',
        symbol: each.marker?.symbol ?? 'diamond',
        events: each.data.map((data, index) => ({
          key: `event:${key}:${data.id ?? `#${String(index)}`}`,
          data,
        })),
        source: each,
      };
    }
    const model: SpanModel = { ...base, kind: 'span', source: each };
    for (const data of each.data) {
      if (ids.has(data.id)) {
        warn(`two rows have the id "${data.id}"; the second is not drawn.`);
        continue;
      }
      ids.add(data.id);
      if (data.end !== null && !Number.isFinite(data.end)) {
        warn(
          `the row "${data.id}" has no end that is a time; it is not drawn.`,
        );
        continue;
      }
      if (!Number.isFinite(data.start)) {
        warn(`the row "${data.id}" has no start that is a time.`);
      }
      if (data.end !== null && data.end < data.start) {
        warn(`the row "${data.id}" ends before it starts.`);
      }
      if (data.end === null && data.status !== undefined) {
        warn(`the row "${data.id}" is open, so its status is not shown.`);
      }
      const row = measure(data, model, now, target);
      if (data.ticks?.some(({ at }) => at < row.from || at > row.to)) {
        warn(`the row "${data.id}" has a step outside it.`);
      }
      rows.push(row);
    }
    return model;
  });
  if (rowOrder === 'start') {
    // The sort is stable, so rows that start together keep the order given.
    const place = ({ data }: RowModel) =>
      Number.isFinite(data.start) ? data.start : Number.POSITIVE_INFINITY;
    rows.sort((a, b) => {
      const [first, second] = [place(a), place(b)];
      return first === second ? 0 : first - second;
    });
  }
  return { series: models, rows, warnings: [...new Set(warnings)] };
};

/** Whether a row stands within a stretch of time, its ends included. */
export const isRowIn = (row: RowModel, from: number, to: number) =>
  Number.isFinite(row.from)
    ? row.from <= to && row.to >= from
    : row.to >= from && row.to <= to;
