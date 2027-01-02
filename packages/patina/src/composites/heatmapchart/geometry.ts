/** The room between two cells, in pixels. */
const GAP = 2;
/** About how wide a character of an axis label or a value is, in pixels. */
const CHARACTER = 6.5;
/** The least width at which a cut column name still says something, in pixels. */
const LEAST_NAME = 48;
/** The least height of a cell that fits its value, in pixels. */
const LEAST_VALUE_HEIGHT = 18;

export type Spot = Readonly<{ row: number; column: number }>;

/** Where the cells are in the plot. Columns run from the reading direction's start. */
export type Grid = Readonly<{
  width: number;
  height: number;
  rows: number;
  columns: number;
  isRightToLeft: boolean;
}>;

/** A cell's box, less the gap around it. */
export const boxOf = (
  { width, height, rows, columns, isRightToLeft }: Grid,
  { row, column }: Spot,
) => {
  const [w, h] = [width / columns, height / rows];
  return {
    x: (isRightToLeft ? columns - 1 - column : column) * w + GAP / 2,
    y: row * h + GAP / 2,
    width: Math.max(w - GAP, 1),
    height: Math.max(h - GAP, 1),
  };
};

/** The cell at a point of the plot, in pixels. */
export const spotAt = (
  { width, height, rows, columns, isRightToLeft }: Grid,
  x: number,
  y: number,
): Spot | undefined => {
  if (x < 0 || y < 0 || x >= width || y >= height) {
    return undefined;
  }
  const column = Math.floor((x / width) * columns);
  return {
    row: Math.floor((y / height) * rows),
    column: isRightToLeft ? columns - 1 - column : column,
  };
};

/** The cell a key moves to; it stops at each edge. From no cell, every key starts at the first. */
export const stepSpot = (
  spot: Spot | undefined,
  { rows, columns, isRightToLeft }: Grid,
  { key, ctrlKey }: Readonly<{ key: string; ctrlKey: boolean }>,
): Spot | undefined => {
  const { row, column } = spot ?? { row: 0, column: 0 };
  const start = isRightToLeft ? 'ArrowRight' : 'ArrowLeft';
  const end = isRightToLeft ? 'ArrowLeft' : 'ArrowRight';
  const to = (nextRow: number, nextColumn: number) =>
    spot === undefined
      ? { row: 0, column: 0 }
      : {
          row: Math.min(Math.max(nextRow, 0), rows - 1),
          column: Math.min(Math.max(nextColumn, 0), columns - 1),
        };
  switch (key) {
    case start:
      return to(row, column - 1);
    case end:
      return to(row, column + 1);
    case 'ArrowUp':
      return to(row - 1, column);
    case 'ArrowDown':
      return to(row + 1, column);
    case 'Home':
      return to(ctrlKey ? 0 : row, 0);
    case 'End':
      return to(ctrlKey ? rows - 1 : row, columns - 1);
    default:
      return undefined;
  }
};

const widest = (labels: readonly string[]) =>
  Math.max(0, ...labels.map((label) => label.length)) * CHARACTER;

/**
 * Which column names are drawn: every one where they fit or can be cut, and every second, third and so
 * on under narrow columns, such as the hours of a day.
 */
export const nameStep = (labels: readonly string[], cellWidth: number) =>
  cellWidth >= LEAST_NAME || cellWidth <= 0
    ? 1
    : Math.max(1, Math.ceil((widest(labels) + 8) / cellWidth));

/** Whether every cell has room for its value. */
export const fitsValues = (
  values: readonly string[],
  box: Readonly<{ width: number; height: number }>,
) => box.height >= LEAST_VALUE_HEIGHT && box.width >= widest(values) + 6;
