import { describe, expect, it } from 'vitest';

import { isRowIn, toTimelineModel } from './model.js';
import type { TimelineChartSeries, TimelineChartSpan } from './types.js';

const row = (
  id: string,
  start: number,
  end: number | null,
  more?: Partial<TimelineChartSpan>,
): TimelineChartSpan => ({ id, name: id, start, end, ...more });

const model = (
  series: readonly TimelineChartSeries[],
  more?: Partial<Parameters<typeof toTimelineModel>[0]>,
) =>
  toTimelineModel({
    series,
    rowOrder: 'series',
    now: 100,
    target: undefined,
    ...more,
  });

const spans = (...data: TimelineChartSpan[]): TimelineChartSeries => ({
  type: 'span',
  name: 'Runs',
  data,
});

describe('toTimelineModel', () => {
  it('measures an open row to now, and one that starts after now as just started', () => {
    const { rows, warnings } = model([
      spans(row('open', 40, null), row('ahead', 120, null)),
    ]);
    expect(rows.map(({ from, to, duration }) => [from, to, duration])).toEqual([
      [40, 100, 60],
      [100, 100, 0],
    ]);
    expect(warnings).toEqual([]);
  });

  it('says a row is over its target only when it took longer', () => {
    const data = [
      row('equal', 0, 10),
      row('over', 0, 11),
      row('own', 0, 11, { target: 20 }),
      row('none', 0, 99, { target: null }),
    ];
    expect(
      model([spans(...data)], { target: { after: 10 } }).rows.map(
        (each) => each.isOverTarget,
      ),
    ).toEqual([false, true, false, false]);
    // A row's own target counts only while the chart has one.
    expect(
      model([spans(row('own', 0, 11, { target: 5 }))]).rows[0]?.target,
    ).toBeUndefined();
  });

  it('lists a row with no start, and leaves out one with no known end or a second id', () => {
    const { rows, warnings } = model([
      spans(
        row('a', Number.NaN, 10),
        row('b', 0, Number.NaN),
        row('a', 5, 6),
        row('c', 9, 3),
      ),
    ]);
    expect(rows.map(({ id }) => id)).toEqual(['a', 'c']);
    expect(rows[0]?.duration).toBeNaN();
    expect(rows[1]).toMatchObject({ from: 9, to: 9, duration: 0 });
    expect(warnings).toHaveLength(4);
  });

  it('orders rows by start, ties as given and unknown starts last', () => {
    const { rows } = model(
      [
        spans(row('late', 9, 10), row('none', Number.NaN, 5)),
        {
          type: 'span',
          name: 'More',
          data: [row('tie', 9, 9), row('first', 1, 2)],
        },
      ],
      { rowOrder: 'start' },
    );
    expect(rows.map(({ id }) => id)).toEqual(['first', 'late', 'tie', 'none']);
  });

  it('shares the palette between spans and events, a threshold taking none', () => {
    const { series } = model([
      { type: 'x-threshold', name: 'Line', value: 3 },
      { type: 'event', name: 'Releases', data: [] },
      spans(),
    ]);
    expect(series.map(({ color }) => color)).toEqual([
      'currentColor',
      'var(--patina-clr-chart-1)',
      'var(--patina-clr-chart-2)',
    ]);
  });
});

describe('isRowIn', () => {
  it('counts both ends, and a row with no start by its end', () => {
    const { rows } = model([spans(row('a', 10, 20), row('b', Number.NaN, 20))]);
    const within = (from: number, to: number) =>
      rows.map((each) => isRowIn(each, from, to));
    expect(within(20, 30)).toEqual([true, true]);
    expect(within(0, 10)).toEqual([true, false]);
    expect(within(21, 30)).toEqual([false, false]);
  });
});
