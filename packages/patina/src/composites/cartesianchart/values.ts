import { nearestPosition } from '../../internal/chart/positions.js';
import type { Messages } from '../../internal/messages.js';
import type { ChartFormatters } from './formatters.js';
import type { SeriesModel } from './model.js';
import type { CartesianChartTooltipItem } from './types.js';

/**
 * A series' value at one x, as the tooltip and the table hold it, with the series it belongs to.
 */
export type ValueRow = Readonly<{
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
export const marksAt = (
  model: SeriesModel,
  x: number,
  positions: readonly number[],
) => positions[nearestPosition(positions, model.value)] === x;

/**
 * One series' value at `x`: a line's, area's or column's value, a band's two, a y threshold's own,
 * and an x threshold's place, its `x`.
 */
export const valueAt = (
  model: SeriesModel,
  x: number,
): CartesianChartTooltipItem => {
  const series = model.source;
  if (model.kind === 'x-threshold') {
    return { x: model.value, y: null, series };
  }
  if (model.kind === 'y-threshold') {
    return { x, y: model.value, series };
  }
  if (model.kind === 'range') {
    const point = model.range.find((each) => each.x === x);
    return {
      x,
      y: null,
      low: point?.low ?? null,
      high: point?.high ?? null,
      series,
    };
  }
  const point = model.points.find((each) => each.x === x);
  return { x, y: point?.y ?? null, series };
};

/**
 * Every shown series' value at `x`, in the series' order. An x threshold marks a place, not a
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
    .map((model) => ({ item: valueAt(model, x), model }));

/** The words a value is written with: a gap's, and a band's two values together. */
export type ValueWords = Pick<Messages['chart'], 'noValueText' | 'rangeText'>;

/** How the chart writes an x and a y in full. */
export type ValueFormats = Pick<ChartFormatters, 'xFull' | 'yFull'>;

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
