import { nearestPosition } from '../../internal/chart/positions.js';
import type { Messages } from '../../internal/messages.js';
import type { ChartFormatters } from './formatters.js';
import type { SeriesModel } from './model.js';
import type { CartesianChartTooltipItem } from './types.js';

/**
 * A series' value at one x, as the tooltip and the table hold it, with the series it belongs to.
 */
export type ValueRow = Readonly<{
  /** Unique among the rows at one x: a scatter may have several points there. */
  key: string;
  item: CartesianChartTooltipItem;
  model: SeriesModel;
}>;

/** Whether a series has any value to draw. */
export const hasValues = (series: SeriesModel) =>
  series.points.some((point) => point.y !== null) ||
  series.range.some((point) => point.low !== null && point.high !== null);

/**
 * Whether an x threshold stands nearest `x` of all the x the crosshair stops at, so the tooltip,
 * the readout and the table name it there.
 */
const marksAt = (model: SeriesModel, x: number, positions: readonly number[]) =>
  positions[nearestPosition(positions, model.value)] === x;

/**
 * One series' values at `x`: a line's, area's or column's value, a band's two, a y threshold's
 * own, and an x threshold's place, its `x`. A scatter or a bubble series has one for each of its
 * points there. An error bar has none: its range goes with the value of its series.
 */
const itemsAt = (
  model: SeriesModel,
  x: number,
): readonly CartesianChartTooltipItem[] => {
  const series = model.source;
  if (series.type === 'errorbar') {
    return [];
  }
  if (model.kind === 'x-threshold') {
    return [{ x: model.value, y: null, series }];
  }
  if (model.kind === 'y-threshold') {
    return [{ x, y: model.value, series }];
  }
  if (model.kind === 'range') {
    const point = model.range.find((each) => each.x === x);
    return [
      {
        x,
        y: null,
        low: point?.low ?? null,
        high: point?.high ?? null,
        series,
      },
    ];
  }
  // The n-th range at an x is the n-th point's there.
  const errorsOf = (nth: number) => {
    const errorRanges = model.errors.flatMap(({ source, range }) => {
      const point = range.filter((each) => each.x === x)[nth];
      return source.type === 'errorbar' &&
        point !== undefined &&
        point.low !== null &&
        point.high !== null
        ? [{ low: point.low, high: point.high, series: source }]
        : [];
    });
    return errorRanges.length > 0 ? { errorRanges } : {};
  };
  const points = model.points.filter((each) => each.x === x);
  if (model.kind === 'scatter' || model.kind === 'bubble') {
    return points.map(({ y, size }, nth) => ({
      x,
      y,
      ...(size === undefined ? {} : { size }),
      ...errorsOf(nth),
      series,
    }));
  }
  return [{ x, y: points[0]?.y ?? null, ...errorsOf(0), series }];
};

/**
 * Every shown series' values at `x`, in the series' order. An x threshold marks a place, not a
 * value: it has a row only at the x it stands nearest, which says where it is.
 */
export const valuesAt = (
  shown: readonly SeriesModel[],
  x: number,
  positions: readonly number[],
): readonly ValueRow[] =>
  shown
    .filter(
      (model) => model.kind !== 'x-threshold' || marksAt(model, x, positions),
    )
    .flatMap((model) =>
      itemsAt(model, x).map((item, index) => ({
        key: `${model.key}-${String(index)}`,
        item,
        model,
      })),
    );

/** The words a value is written with: a gap's, and a band's two values together. */
export type ValueWords = Pick<
  Messages['chart'],
  'noValueText' | 'rangeText' | 'detailText' | 'partsLabel'
>;

/** How the chart writes an x and a y in full. */
export type ValueFormats = Pick<
  ChartFormatters,
  'xFull' | 'yFull' | 'sizeFull'
>;

/**
 * A value as the chart writes it: the value, a band's two, an x threshold's place, or the gap's
 * words.
 */
export const writtenValue = (
  item: CartesianChartTooltipItem,
  formats: ValueFormats,
  words: ValueWords,
): string => {
  if (item.series.type === 'x-threshold') {
    return formats.xFull(item.x);
  }
  if (item.low !== undefined || item.high !== undefined) {
    return item.low === null ||
      item.low === undefined ||
      item.high === null ||
      item.high === undefined
      ? words.noValueText
      : words.rangeText(formats.yFull(item.low), formats.yFull(item.high));
  }
  return item.y === null ? words.noValueText : formats.yFull(item.y);
};

/**
 * What the chart says under a value: a bubble's size, and the ranges of the error bars on it, each
 * after its name; nothing for any other value.
 */
export const writtenDetail = (
  item: CartesianChartTooltipItem,
  formats: ValueFormats,
  words: ValueWords,
): string | undefined => {
  const details = [
    ...(item.size !== undefined && item.series.type === 'bubble'
      ? [formats.sizeFull(item.series.sizeAxis, item.size)]
      : []),
    ...(item.errorRanges ?? []).map(({ low, high, series }) => {
      const range = words.rangeText(formats.yFull(low), formats.yFull(high));
      return series.name === undefined
        ? range
        : words.detailText(series.name, range);
    }),
  ];
  return details.length === 0 ? undefined : details.join(', ');
};
