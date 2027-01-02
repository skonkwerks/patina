import { describe, expect, it } from 'vitest';

import { colorScaleOf } from './colors.js';

/** How much of a color is mixed in, and which. */
const partOf = (color: string) => {
  const [, name, percent] =
    /in oklab, var\(--patina-clr-(chart-\d)\) ([\d.]+)%/.exec(color) ?? [];
  return [name, Number(percent)];
};
const scale = (
  values: readonly number[],
  options: Parameters<typeof colorScaleOf>[1] = {},
) => {
  const { colorOf } = colorScaleOf(values, options, 'surface');
  return (value: number) => partOf(colorOf(value));
};

describe('a scale of one color', () => {
  it('runs from the lowest value to the highest', () => {
    const at = scale([10, 30]);
    expect(at(10)).toEqual(['chart-1', 12]);
    expect(at(20)).toEqual(['chart-1', 56]);
    expect(at(30)).toEqual(['chart-1', 100]);
  });

  it('takes fixed ends, and gives values beyond them the color of the end', () => {
    const at = scale([10, 30], { min: 0, max: 20 });
    expect(at(10)).toEqual(['chart-1', 56]);
    expect(at(30)).toEqual(['chart-1', 100]);
  });

  it('gives a single value the full color', () => {
    expect(scale([5, 5])(5)).toEqual(['chart-1', 100]);
  });

  it('gives values at or below a minimum of the app the lowest color', () => {
    expect(scale([0, 0], { min: 0 })(0)).toEqual(['chart-1', 12]);
    expect(scale([0, 50], { min: 100 })(50)).toEqual(['chart-1', 12]);
  });
});

describe('a scale with a midpoint', () => {
  it('gives an equal distance on either side an equal strength', () => {
    const at = scale([-10, 40], { midpoint: 0 });
    expect(at(40)).toEqual(['chart-1', 100]);
    expect(at(10)).toEqual(['chart-1', 25]);
    expect(at(-10)).toEqual(['chart-2', 25]);
    expect(at(0)).toEqual(['chart-1', 0]);
  });
});

describe('a scale with thresholds', () => {
  it('has one color for each step, a threshold belonging to the step above it', () => {
    const at = scale([0, 100], { thresholds: [50, 10] });
    expect(at(9)).toEqual(['chart-1', 12]);
    expect(at(10)).toEqual(['chart-1', 56]);
    expect(at(49)).toEqual(['chart-1', 56]);
    expect(at(50)).toEqual(['chart-1', 100]);
  });

  it('counts outwards from the midpoint', () => {
    const around = scale([0], { midpoint: 0, thresholds: [-5, 5, 10] });
    expect(around(-6)).toEqual(['chart-2', 100]);
    expect(around(0)).toEqual(['chart-1', 0]);
    expect(around(7)).toEqual(['chart-1', 50]);
    expect(around(12)).toEqual(['chart-1', 100]);
    const at = scale([0], { midpoint: 0, thresholds: [0] });
    expect(at(-1)).toEqual(['chart-2', 100]);
    expect(at(0)).toEqual(['chart-1', 100]);
  });
});

describe('a scale of the colors given', () => {
  const colors = ['green', 'yellow', 'red'];

  it('blends them from the lowest value to the highest', () => {
    const { colorOf, turns } = colorScaleOf([0, 100], { colors }, 'surface');
    expect([0, 50, 100].map((value) => colorOf(value))).toEqual(colors);
    expect(colorOf(75)).toBe('color-mix(in oklab, red 50%, yellow)');
    expect(turns).toEqual([50]);
  });

  it('has the middle of the list at the midpoint', () => {
    const { colorOf, turns } = colorScaleOf(
      [-10, 40],
      { colors, midpoint: 0 },
      'surface',
    );
    expect(colorOf(0)).toBe('yellow');
    expect(colorOf(40)).toBe('red');
    expect(colorOf(-10)).toBe('color-mix(in oklab, yellow 75%, green)');
    expect(turns).toEqual([0]);
  });

  it('gives each step its own, and blends another number of them', () => {
    const { steps } = colorScaleOf(
      [0],
      { colors, thresholds: [10, 50] },
      'surface',
    );
    expect(steps?.map(({ color }) => color)).toEqual(colors);
    const more = colorScaleOf(
      [0],
      { colors: ['white', 'red'], thresholds: [10, 50] },
      'surface',
    );
    expect(more.steps?.map(({ color }) => color)).toEqual([
      'white',
      'color-mix(in oklab, red 50%, white)',
      'red',
    ]);
  });
});
