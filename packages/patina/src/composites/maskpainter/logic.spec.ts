import { describe, expect, it } from 'vitest';

import { fromPixels, toPixels } from './pixels.js';
import {
  forEachRun,
  forEachSpan,
  type Point,
  type Raster,
  rasterOf,
  snapshotOf,
} from './raster.js';

const size = { width: 40, height: 30 };

/** A raster with a line across it, to the end of a row, and a gap in it. */
const painted = (): Raster => {
  const raster = new Uint8Array(size.width * size.height);
  forEachSpan({ x: 3, y: 3 }, { x: 39, y: 20 }, 3, size, (row, start, end) => {
    raster.fill(1, row * size.width + start, row * size.width + end);
  });
  raster.fill(0, 11 * size.width + 20, 11 * size.width + 22);
  return raster;
};

/** How far a point is from the line between two others. */
const distance = (point: Point, from: Point, to: Point) => {
  const squared = (to.x - from.x) ** 2 + (to.y - from.y) ** 2;
  const along =
    squared === 0
      ? 0
      : ((point.x - from.x) * (to.x - from.x) +
          (point.y - from.y) * (to.y - from.y)) /
        squared;
  const at = Math.min(1, Math.max(0, along));
  return Math.hypot(
    point.x - (from.x + at * (to.x - from.x)),
    point.y - (from.y + at * (to.y - from.y)),
  );
};

describe('forEachSpan', () => {
  it.each([
    ['a dot', { x: 20, y: 15 }, { x: 20, y: 15 }, 6.3],
    ['a level line', { x: 8, y: 15 }, { x: 31, y: 15 }, 4.2],
    ['an upright line', { x: 20, y: 5 }, { x: 20, y: 26 }, 4.2],
    ['a slope', { x: 6.4, y: 22.1 }, { x: 33.7, y: 7.9 }, 5.6],
    ['a slope past the corners', { x: -4, y: -3 }, { x: 44, y: 34 }, 7.1],
  ])(
    'covers exactly the pixels whose center is under %s',
    (_, from, to, radius) => {
      const covered = new Set<number>();
      forEachSpan(from, to, radius, size, (row, start, end) => {
        for (let x = start; x < end; x += 1) {
          covered.add(row * size.width + x);
        }
      });
      const expected = new Set<number>();
      for (let index = 0; index < size.width * size.height; index += 1) {
        const center = {
          x: (index % size.width) + 0.5,
          y: Math.floor(index / size.width) + 0.5,
        };
        if (distance(center, from, to) <= radius) {
          expected.add(index);
        }
      }
      expect(expected.size).toBeGreaterThan(0);
      expect(covered).toEqual(expected);
    },
  );

  it('covers a pixel with the smallest brush, even at its corner', () => {
    const rows: number[] = [];
    forEachSpan({ x: 5, y: 5 }, { x: 5, y: 5 }, 0.01, size, (row) =>
      rows.push(row),
    );
    expect(rows).not.toEqual([]);
  });

  it('calls nothing for a stroke outside the picture', () => {
    const rows: number[] = [];
    forEachSpan({ x: -20, y: 5 }, { x: -9, y: 5 }, 4, size, (row) =>
      rows.push(row),
    );
    expect(rows).toEqual([]);
  });
});

describe('forEachRun', () => {
  it('gives each run of painted pixels, with one that ends its row', () => {
    const raster = new Uint8Array([0, 1, 1, 0, 1, 1, 1, 1, 1, 0]);
    const runs: number[][] = [];
    forEachRun(raster, { width: 5, height: 2 }, (...run) => runs.push(run));
    expect(runs).toEqual([
      [0, 1, 3],
      [0, 4, 5],
      [1, 0, 4],
    ]);
  });
});

describe('a snapshot', () => {
  it('counts the painted pixels, and makes the same mask again', () => {
    const raster = painted();
    const snapshot = snapshotOf(raster, size);
    expect(snapshot.paintedCount).toBe(
      raster.filter((pixel) => pixel === 1).length,
    );
    expect(rasterOf(snapshot, size)).toEqual(raster);
  });
});

describe('the pixels of a mask', () => {
  const raster = new Uint8Array([1, 0]);

  it('are white on black, or transparent in black', () => {
    expect([...toPixels(raster, 'white')]).toEqual([
      255, 255, 255, 255, 0, 0, 0, 255,
    ]);
    expect([...toPixels(raster, 'transparent')]).toEqual([
      0, 0, 0, 0, 0, 0, 0, 255,
    ]);
  });

  it.each(['white', 'transparent'] as const)('read back as %s', (format) => {
    expect(fromPixels(toPixels(raster, format), format)).toEqual(raster);
  });

  it('read a soft edge as painted from its half', () => {
    const edge = new Uint8ClampedArray([0, 0, 0, 127, 0, 0, 0, 128]);
    expect([...fromPixels(edge, 'transparent')]).toEqual([1, 0]);
  });
});
