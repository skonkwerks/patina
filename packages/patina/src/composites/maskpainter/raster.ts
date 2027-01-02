/** A point in the pixels of the picture, from its top left corner. */
export type Point = Readonly<{ x: number; y: number }>;

export type Size = Readonly<{ width: number; height: number }>;

/** A byte for each pixel of the picture, row by row: 1 where it is painted, 0 elsewhere. */
export type Raster = Uint8Array<ArrayBuffer>;

/** The pixels of one row from `start` up to, not including, `end`. */
type OnSpan = (row: number, start: number, end: number) => void;

/** The brush's width, as a percentage of the picture's shorter side. */
export const BRUSH_SIZES = { min: 1, max: 50 };

/** The smallest brush that always covers a pixel's center, wherever it stands. */
const MIN_RADIUS = Math.SQRT1_2;

/**
 * Calls `onSpan` for the pixels a round brush covers as it moves from one point to another: every
 * pixel whose center is under it, and no pixel in part. The covered shape is convex, so a row of it
 * is a single span, which ends where the row crosses one of the two circles or one of the two lines
 * between them.
 */
export const forEachSpan = (
  from: Point,
  to: Point,
  brushRadius: number,
  { width, height }: Size,
  onSpan: OnSpan,
) => {
  const radius = Math.max(brushRadius, MIN_RADIUS);
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  // From the line's middle to its edge.
  const edge =
    length === 0
      ? { x: 0, y: 0 }
      : {
          x: (-(to.y - from.y) / length) * radius,
          y: ((to.x - from.x) / length) * radius,
        };
  const top = Math.max(0, Math.floor(Math.min(from.y, to.y) - radius));
  const bottom = Math.min(height, Math.ceil(Math.max(from.y, to.y) + radius));
  for (let row = top; row < bottom; row += 1) {
    const middle = row + 0.5;
    let left = Infinity;
    let right = -Infinity;
    const cover = (x: number) => {
      left = Math.min(left, x);
      right = Math.max(right, x);
    };
    for (const end of [from, to]) {
      const reach = radius ** 2 - (middle - end.y) ** 2;
      if (reach >= 0) {
        cover(end.x - Math.sqrt(reach));
        cover(end.x + Math.sqrt(reach));
      }
    }
    for (const side of [1, -1]) {
      const startY = from.y + side * edge.y;
      const endY = to.y + side * edge.y;
      if (startY !== endY) {
        const along = (middle - startY) / (endY - startY);
        if (along >= 0 && along <= 1) {
          cover(from.x + side * edge.x + along * (to.x - from.x));
        }
      }
    }
    const start = Math.max(0, Math.ceil(left - 0.5));
    const end = Math.min(width, Math.floor(right - 0.5) + 1);
    if (start < end) {
      onSpan(row, start, end);
    }
  }
};

/** Calls `onSpan` for each run of painted pixels. */
export const forEachRun = (
  raster: Raster,
  { width, height }: Size,
  onSpan: OnSpan,
) => {
  for (let row = 0; row < height; row += 1) {
    const line = raster.subarray(row * width, (row + 1) * width);
    let start = line.indexOf(1);
    while (start !== -1) {
      const gap = line.indexOf(0, start);
      const end = gap === -1 ? width : gap;
      onSpan(row, start, end);
      start = line.indexOf(1, end);
    }
  }
};

/**
 * A mask at one moment, as the runs of its painted pixels: a start and an end for each, counted over
 * the whole picture. A stroke's is thousands of times smaller than its raster, so each step of a
 * large picture can keep one, and Undo needs no stroke drawn again.
 */
export type Snapshot = Readonly<{ runs: Uint32Array; paintedCount: number }>;

export const EMPTY_SNAPSHOT: Snapshot = {
  runs: new Uint32Array(),
  paintedCount: 0,
};

export const snapshotOf = (raster: Raster, size: Size): Snapshot => {
  const runs: number[] = [];
  let paintedCount = 0;
  forEachRun(raster, size, (row, start, end) => {
    runs.push(row * size.width + start, row * size.width + end);
    paintedCount += end - start;
  });
  return { runs: Uint32Array.from(runs), paintedCount };
};

export const rasterOf = ({ runs }: Snapshot, size: Size): Raster => {
  const raster = new Uint8Array(size.width * size.height);
  for (let index = 0; index < runs.length; index += 2) {
    raster.fill(1, runs[index], runs[index + 1]);
  }
  return raster;
};
