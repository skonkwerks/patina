import {
  numberTickFormat,
  numberValueFormat,
  timeTickFormat,
  timeValueFormat,
} from '../../internal/chart/format.js';
import type { ChartGeometry } from './geometry.js';
import type { CartesianChartXAxis, CartesianChartYAxis } from './types.js';

type Format = (value: number) => string;

export type ChartFormatters = Readonly<{
  /** An x tick's label, short: "6:00 AM", "Dec 28". */
  xTick: Format;
  /** An x value in full, as the tooltip and the table write it: "Dec 28, 2026, 2:00 PM UTC". */
  xFull: Format;
  yTick: Format;
  yFull: Format;
}>;

/**
 * How the chart writes its values: the axis' own `valueFormatter` where the app gives one, or else
 * the locale's numbers and dates, a tick as short as its neighbors allow and a value in full.
 */
export const chartFormatters = (
  locale: string,
  geometry: ChartGeometry,
  xAxis: CartesianChartXAxis | undefined,
  yAxis: CartesianChartYAxis | undefined,
): ChartFormatters => {
  const timeZone = xAxis?.timeZone ?? 'UTC';
  const categories = xAxis?.categories ?? [];
  const categoryName = (value: number) => categories[value] ?? String(value);
  return {
    xTick:
      xAxis?.valueFormatter ??
      (xAxis?.type === 'datetime'
        ? timeTickFormat(locale, timeZone, geometry.xTicks)
        : xAxis?.type === 'category'
          ? categoryName
          : numberTickFormat(locale, geometry.xTicks)),
    xFull:
      xAxis?.valueFormatter ??
      (xAxis?.type === 'datetime'
        ? timeValueFormat(locale, timeZone, geometry.positions)
        : xAxis?.type === 'category'
          ? categoryName
          : numberValueFormat(locale)),
    yTick: yAxis?.valueFormatter ?? numberTickFormat(locale, geometry.yTicks),
    yFull: yAxis?.valueFormatter ?? numberValueFormat(locale),
  };
};
