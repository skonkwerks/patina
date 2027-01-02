'use client';

import { memo } from 'react';

import { type ColorScale, inkOn } from './colors.js';
import { boxOf, fitsValues, type Grid, type Spot } from './geometry.js';
import type { HeatmapModel } from './model.js';
import type { HeatmapStyles } from './styles.js';

/** The corners of a cell, in pixels. */
const RADIUS = 2;

type CellsProps = Readonly<{
  model: HeatmapModel;
  grid: Grid;
  scale: ColorScale;
  /** Writes the values in the cells, or nothing. */
  format: ((value: number) => string) | undefined;
  styles: HeatmapStyles;
}>;

/**
 * The cells: each its color, its value where there is room for every cell's, and one without data an
 * outline with a stroke across. Drawn again only when the data or the size changes, not as the pointer
 * moves.
 */
export const Cells = memo(
  ({ model, grid, scale, format, styles }: CellsProps) => {
    const first = boxOf(grid, { row: 0, column: 0 });
    const isWritten =
      format !== undefined && fitsValues(model.values.map(format), first);
    return (
      <svg
        aria-hidden
        width={grid.width}
        height={grid.height}
        className={styles.cells()}
      >
        {model.cells.flatMap((cells, row) =>
          cells.map(({ x, y, value }, column) => {
            const box = boxOf(grid, { row, column });
            const key = JSON.stringify([y, x]);
            if (value === null) {
              return (
                <path
                  key={key}
                  data-cell={key}
                  d={`M${String(box.x + 0.5)},${String(box.y + 0.5)}h${String(box.width - 1)}v${String(box.height - 1)}h${String(1 - box.width)}zl${String(box.width - 1)},${String(box.height - 1)}`}
                  className={styles.missing()}
                />
              );
            }
            const color = scale.colorOf(value);
            return (
              <g key={key} data-cell={key}>
                <rect {...box} rx={RADIUS} style={{ fill: color }} />
                {isWritten && (
                  <text
                    x={box.x + box.width / 2}
                    y={box.y + box.height / 2}
                    textAnchor='middle'
                    dominantBaseline='central'
                    className={styles.cellValue()}
                    style={{ fill: inkOn(color) }}
                  >
                    {format(value)}
                  </text>
                )}
              </g>
            );
          }),
        )}
      </svg>
    );
  },
);
Cells.displayName = 'Cells';

/** The cell pointed at, outlined, with a line around its row and its column. */
export const CellMark = ({
  spot,
  grid,
  styles,
}: Readonly<{ spot: Spot; grid: Grid; styles: HeatmapStyles }>) => {
  const box = boxOf(grid, spot);
  return (
    <svg
      aria-hidden
      width={grid.width}
      height={grid.height}
      className={styles.marks()}
    >
      <rect
        x={0.5}
        y={box.y - 0.5}
        width={Math.max(grid.width - 1, 0)}
        height={box.height + 1}
        rx={RADIUS}
        className={styles.band()}
      />
      <rect
        x={box.x - 0.5}
        y={0.5}
        width={box.width + 1}
        height={Math.max(grid.height - 1, 0)}
        rx={RADIUS}
        className={styles.band()}
      />
      <rect {...box} rx={RADIUS} className={styles.mark()} />
    </svg>
  );
};
