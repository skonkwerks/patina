import { describe, expect, it } from 'vitest';

import { bracketsOf } from './brackets.js';
import { HEADER, laneGeometry } from './geometry.js';
import { type IntervalModel, shownOf, toLaneModels } from './model.js';
import type { LaneChartSeries, LaneChartYAxis } from './types.js';

const SERIES: readonly LaneChartSeries[] = [
  {
    type: 'lane',
    id: 'a',
    name: 'A',
    data: [
      { x: 0, y: 40 },
      { x: 10, y: 4 },
    ],
  },
  { type: 'lane', id: 'b', name: 'B', data: [{ x: 0, y: 2 }] },
];

const geometryOf = (
  options: Readonly<{
    series?: readonly LaneChartSeries[];
    yAxis?: LaneChartYAxis;
    zoom?: Readonly<{ from: number; to: number }>;
    now?: number;
  }> = {},
) => {
  const { models } = toLaneModels(options.series ?? SERIES, options.now, 0);
  return laneGeometry({
    shown: shownOf(models, new Set(models.map((model) => model.key))),
    xAxis: undefined,
    yAxis: options.yAxis,
    now: options.now,
    zoom: options.zoom,
    width: 100,
    height: HEADER + 128,
    isRightToLeft: false,
  });
};

/** How much of its lane a value fills, against the most it can. */
const share = (
  geometry: ReturnType<typeof geometryOf>,
  key: string,
  value: number,
) => {
  const place = [...geometry.places].find(([lane]) => lane.key === key)?.[1];
  return place === undefined
    ? undefined
    : (place.foot - place.at(value)) / (place.foot - place.at(1e9));
};

describe('laneGeometry', () => {
  it('has one scale for every lane, to the largest value in view', () => {
    expect(share(geometryOf(), 'a', 20)).toBeCloseTo(0.5);
    expect(share(geometryOf(), 'b', 20)).toBeCloseTo(0.5);
  });

  it('fits what is in force in a zoomed range, from its start', () => {
    const later = geometryOf({ zoom: { from: 12, to: 20 } });
    expect(share(later, 'a', 4)).toBeCloseTo(1);
    // 40 still holds at 5.
    const across = geometryOf({ zoom: { from: 5, to: 20 } });
    expect(share(across, 'a', 4)).toBeCloseTo(0.1);
  });

  it('takes the greatest maximum in view, and a lane its own', () => {
    const yAxis = {
      max: [
        { x: 0, y: 80 },
        { x: 5, y: 8 },
      ],
    };
    expect(share(geometryOf({ yAxis }), 'b', 8)).toBeCloseTo(0.1);
    expect(
      share(geometryOf({ yAxis, zoom: { from: 6, to: 9 } }), 'b', 8),
    ).toBeCloseTo(1);
    const series = SERIES.map((each) =>
      each.id === 'b' && each.type === 'lane' ? { ...each, max: 4 } : each,
    );
    expect(share(geometryOf({ series, yAxis }), 'b', 2)).toBeCloseTo(0.5);
  });

  it('takes a maximum under one, and fits the values where none is in view', () => {
    const half = geometryOf({ yAxis: { max: 0.5 } });
    expect(share(half, 'b', 0.25)).toBeCloseTo(0.5);
    const later = geometryOf({
      yAxis: { max: [{ x: 8, y: 100 }] },
      zoom: { from: 1, to: 5 },
    });
    expect(share(later, 'a', 20)).toBeCloseTo(0.5);
  });

  it('keeps its scale past a value that is no number', () => {
    const series: LaneChartSeries[] = [
      ...SERIES,
      { type: 'lane', id: 'c', name: 'C', data: [{ x: 1, y: Number.NaN }] },
    ];
    expect(share(geometryOf({ series }), 'a', 20)).toBeCloseTo(0.5);
  });

  it('gives two lanes of one id a row each', () => {
    const [first] = SERIES;
    const series = first === undefined ? [] : [first, { ...first }];
    expect(geometryOf({ series }).places.size).toBe(2);
  });

  it('draws a value under the least at the foot, and one over the most at the top', () => {
    const geometry = geometryOf({ yAxis: { max: 10 } });
    expect(share(geometry, 'a', -3)).toBe(0);
    expect(share(geometry, 'a', 40)).toBe(1);
  });

  it('reaches to now, where the last values stop', () => {
    const geometry = geometryOf({ now: 30 });
    expect([geometry.from, geometry.to, geometry.end]).toEqual([0, 30, 30]);
  });
});

describe('bracketsOf', () => {
  it('stacks what overlaps in three rows, and counts the rest', () => {
    const { models } = toLaneModels(
      [
        ...SERIES,
        {
          type: 'interval',
          name: 'Reservation',
          lane: 'a',
          data: [
            { start: 0, end: 5 },
            { start: 1, end: 6 },
            { start: 2 },
            { start: 3, end: 4 },
            { start: 3, end: 4 },
            // It starts as the first ends, so it takes the first row.
            { start: 5, end: 30 },
          ],
        },
      ],
      undefined,
      0,
    );
    const placed = bracketsOf(
      models.filter(
        (model): model is IntervalModel => model.kind === 'interval',
      ),
      { from: 0, to: 20, end: 20 },
    );
    expect(placed.map(({ row, more }) => [row, more])).toEqual([
      [0, 0],
      [1, 0],
      [2, 2],
      [0, 0],
    ]);
    // One still open, and one the view cuts, have no end of their own.
    expect(placed.map(({ hasEnd }) => hasEnd)).toEqual([
      true,
      true,
      false,
      false,
    ]);
  });
});
