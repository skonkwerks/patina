import { describe, expect, it } from 'vitest';

import { makeScale } from '../../internal/chart/scale.js';
import { chartGeometry, ticksEvery } from './geometry.js';
import { toModel } from './model.js';
import type { CartesianChartSeries, CartesianChartXAxis } from './types.js';
import { lineValuesIn, toZoomSpan, zoomOn } from './zoomspan.js';

const geometryOf = (
  series: readonly CartesianChartSeries[],
  zoom: Readonly<{ from: number; to: number }> | undefined,
  xAxis?: CartesianChartXAxis,
) =>
  chartGeometry({
    isInverted: false,
    shown: toModel(series),
    xAxis,
    yAxis: undefined,
    zoom,
    width: 400,
    height: 200,
    isRightToLeft: false,
  });

describe('toZoomSpan', () => {
  it('puts the ends in order, and takes no range without an x or a number', () => {
    expect(toZoomSpan({ x: { startValue: 5, endValue: 2 } })).toEqual({
      from: 2,
      to: 5,
    });
    expect(toZoomSpan(null)).toBeUndefined();
    expect(toZoomSpan({})).toBeUndefined();
    expect(
      toZoomSpan({ x: { startValue: Number.NaN, endValue: 2 } }),
    ).toBeUndefined();
  });

  it('is none on a logarithmic axis that cannot hold it', () => {
    expect(zoomOn('logarithmic', { from: 0, to: 5 })).toBeUndefined();
    expect(zoomOn('linear', { from: 0, to: 5 })).toEqual({ from: 0, to: 5 });
  });
});

describe('lineValuesIn', () => {
  it('has where a line crosses each end, with no point of its own inside', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 10, y: 100 },
    ];
    expect(lineValuesIn(points, { from: 4, to: 6 })).toEqual([40, 60]);
  });

  it('crosses no gap', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 5, y: null },
      { x: 10, y: 100 },
    ];
    expect(lineValuesIn(points, { from: 4, to: 6 })).toEqual([null]);
  });
});

describe('ticksEvery', () => {
  const HOUR = 3_600_000;
  const hoursIn = (width: number) => {
    const start = Date.UTC(2026, 11, 1, 6);
    const scale = makeScale({
      type: 'datetime',
      domain: [start, start + 11 * HOUR],
      range: [0, width],
    });
    return ticksEvery(scale, 2 * HOUR, 5, 64).map((tick) =>
      new Date(tick).getUTCHours(),
    );
  };

  it('keeps the step the app sets, or a multiple of it where it would crowd', () => {
    expect(hoursIn(800)).toEqual([6, 8, 10, 12, 14, 16]);
    expect(hoursIn(270)).toEqual([8, 12, 16]);
  });

  it('keeps midnight among hours too many for the width', () => {
    const start = Date.UTC(2026, 11, 28);
    const scale = makeScale({
      type: 'datetime',
      domain: [start, start + 48 * HOUR],
      range: [0, 640],
    });
    // Five hours would fit, and would miss the second midnight.
    expect(
      ticksEvery(scale, HOUR, 6, 64, () => 0).map(
        (tick) => (tick - start) / HOUR,
      ),
    ).toEqual([0, 6, 12, 18, 24, 30, 36, 42, 48]);
  });
});

describe('a chart whose ends the app sets', () => {
  const series = [
    {
      type: 'column',
      name: 'Orders',
      data: [
        { x: 1, y: 900 },
        { x: 2, y: 20 },
        { x: 3, y: 30 },
      ],
    },
  ] as const;

  it('leaves out what stands beyond them, from the drawing and the y axis', () => {
    const geometry = geometryOf(series, undefined, { min: 1.2, max: 3 });
    expect(geometry.positions).toEqual([2, 3]);
    expect([1, 2, 3].map(geometry.isInView)).toEqual([false, true, true]);
    expect(geometry.x.domain).toEqual([1.2, 3.5]);
    expect(geometry.y.domain).toEqual([0, 30]);
    expect(geometry.view).toEqual({ from: 1.2, to: 3 });
  });

  it('reaches the end of the axis on the side left to the data', () => {
    expect(geometryOf(series, undefined, { min: 2 }).view).toEqual({
      from: 2,
      to: 3.5,
    });
    expect(geometryOf(series, undefined).view).toBeUndefined();
  });

  it('spaces the ticks of a value axis along the foot', () => {
    const ticksOf = (isInverted: boolean) =>
      chartGeometry({
        isInverted,
        shown: toModel(series),
        xAxis: { min: 2 },
        yAxis: { max: 40, tickInterval: 2 },
        zoom: undefined,
        width: 400,
        height: 400,
        isRightToLeft: false,
      }).yTicks;
    expect(ticksOf(false).slice(0, 3)).toEqual([0, 2, 4]);
    expect(ticksOf(true).slice(0, 3)).toEqual([0, 4, 8]);
  });
});

describe('a zoomed chart', () => {
  it('runs from the first x to the last, stops only there, and fits its values', () => {
    const geometry = geometryOf(
      [{ type: 'line', name: 'A', data: [1000, 10, 20, 30, 1000] }],
      { from: 1, to: 3 },
    );
    expect(geometry.x.domain).toEqual([1, 3]);
    expect(geometry.positions).toEqual([1, 2, 3]);
    expect(geometry.y.domain[1]).toBeLessThan(1000);
  });

  it('fits a line between categories to those chosen, not to the way out of them', () => {
    const { y } = geometryOf(
      [{ type: 'line', name: 'A', data: [1000, 10, 12, 11] }],
      { from: 1, to: 3 },
      { type: 'category', categories: ['a', 'b', 'c', 'd'] },
    );
    expect(y.domain[1]).toBeLessThan(20);
  });

  it('keeps its first and last columns whole', () => {
    const series: CartesianChartSeries[] = [
      { type: 'column', name: 'A', data: [1, 2, 3, 4, 5] },
    ];
    expect(geometryOf(series, { from: 1, to: 3 }).x.domain).toEqual([0.5, 3.5]);
    const categories = ['a', 'b', 'c', 'd', 'e'];
    expect(
      geometryOf(series, { from: 1, to: 3 }, { type: 'category', categories }).x
        .domain,
    ).toEqual([0.5, 3.5]);
  });
});
