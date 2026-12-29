import { describe, expect, it } from 'vitest';

import { chartGeometry } from './geometry.js';
import { toModel } from './model.js';
import type { CartesianChartSeries, CartesianChartXAxis } from './types.js';
import { lineValuesIn, toZoomSpan, zoomOn } from './zoomspan.js';

const geometryOf = (
  series: readonly CartesianChartSeries[],
  zoom: Readonly<{ from: number; to: number }>,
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
