import {
  exactTimeFormat,
  numberTickFormat,
  numberValueFormat,
  timeTickFormat,
} from '../../internal/chart/format.js';
import type { LaneWriter } from './at.js';
import type { LaneGeometry } from './geometry.js';
import type { LaneModel } from './model.js';
import type { LaneChartStep, LaneChartXAxis } from './types.js';

/** How the chart writes its times: short on the axis, and in full everywhere else. */
export const xFormatters = (
  locale: string,
  { xTicks, stops }: Pick<LaneGeometry, 'xTicks' | 'stops'>,
  /** A time chosen between two stops, which is written as exactly. */
  between: number | undefined,
  xAxis: LaneChartXAxis | undefined,
) => {
  const timeZone = xAxis?.timeZone ?? 'UTC';
  const isTime = xAxis?.type === 'datetime';
  return {
    tick:
      xAxis?.valueFormatter ??
      (isTime
        ? timeTickFormat(locale, timeZone, xTicks)
        : numberTickFormat(locale, xTicks)),
    full:
      xAxis?.valueFormatter ??
      (isTime
        ? exactTimeFormat(
            locale,
            timeZone,
            between === undefined
              ? stops
              : [...stops, between].sort((a, b) => a - b),
          )
        : numberValueFormat(locale)),
  };
};

const longest = <T>(values: Iterable<T>, write: (value: T) => string) => {
  let found: T | undefined;
  let length = -1;
  for (const value of values) {
    const next = write(value).length;
    if (next > length) {
      found = value;
      length = next;
    }
  }
  return found;
};

/** Each lane's longest value as written, so the column of names never changes its width. */
export const widestValues = (
  lanes: readonly LaneModel[],
  sharedMax: readonly LaneChartStep[] | undefined,
  format: (value: number) => string,
  writer: LaneWriter,
): ReadonlyMap<LaneModel, string> =>
  new Map(
    lanes.map((lane) => {
      const values = new Set(
        lane.steps.flatMap((step) => (step.y === null ? [] : [step.y])),
      );
      const max = longest(
        new Set((lane.max ?? sharedMax ?? []).map((step) => step.y)),
        format,
      );
      const written = [
        writer.value({ y: longest(values, format) ?? null, max }),
        // Before its first value, or in a gap, a lane has none.
        writer.value({ y: null, max }),
      ];
      return [lane, longest(written, (text) => text) ?? ''] as const;
    }),
  );
