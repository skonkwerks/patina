'use client';

import { type Grid, nameStep, type Spot } from './geometry.js';
import type { Category } from './model.js';
import type { HeatmapStyles } from './styles.js';

/** How near an end of the plot, in pixels, a column's name is set against that end. */
const EDGE = 20;

type NamesProps = Readonly<{
  names: readonly Category[];
  grid: Grid;
  spot: Spot | undefined;
  styles: HeatmapStyles;
}>;

/** The rows' names, each beside its row. Hidden from assistive technology, which the plot answers. */
export const RowNames = ({
  names,
  rows,
  spot,
  styles,
}: Pick<NamesProps, 'names' | 'spot' | 'styles'> &
  Readonly<{ rows: number }>) => (
  <div aria-hidden className={styles.yLabels({ className: 'h-full' })}>
    {names.map(({ id, label }) => (
      // As wide as the name of the row pointed at, which is bolder.
      <span key={id} className={styles.ySizer({ className: 'font-medium' })}>
        {label}
      </span>
    ))}
    {names.map(({ id, label }, row) => (
      <span
        key={id}
        className={styles.yLabel({
          className: row === spot?.row ? styles.activeName() : undefined,
        })}
        style={{ top: `${String(((row + 0.5) / rows) * 100)}%` }}
      >
        {label}
      </span>
    ))}
  </div>
);

/**
 * The columns' names, each under its column: cut to its width, or only some of them under narrow
 * columns, among which the one pointed at takes the place of those beside it.
 */
export const ColumnNames = ({ names, grid, spot, styles }: NamesProps) => {
  const cellWidth = grid.width / grid.columns;
  const step = nameStep(
    names.map(({ label }) => label),
    cellWidth,
  );
  return (
    <div aria-hidden className={styles.xLabels()}>
      {(grid.width > 0 ? names : []).map(({ id, label }, column) => {
        const isActive = column === spot?.column;
        const isNearActive =
          spot !== undefined && Math.abs(column - spot.column) < step;
        if (!isActive && (column % step !== 0 || isNearActive)) {
          return null;
        }
        const index = grid.isRightToLeft ? grid.columns - 1 - column : column;
        const at = (index + 0.5) * cellWidth;
        const isCut = step === 1;
        const shift =
          isCut || (at >= EDGE && at <= grid.width - EDGE)
            ? '-50%'
            : at < EDGE
              ? `-${String(at)}px`
              : `calc(-100% + ${String(grid.width - at)}px)`;
        return (
          <span
            key={id}
            className={styles.xLabel({
              className: [
                isCut && 'truncate text-center leading-4',
                isActive && styles.activeName(),
              ],
            })}
            style={{
              left: at,
              width: isCut ? cellWidth - 4 : undefined,
              transform: `translateX(${shift})`,
            }}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
};
