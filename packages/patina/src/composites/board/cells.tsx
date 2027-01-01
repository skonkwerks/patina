'use client';

import type { Ref } from 'react';

import { boxOf } from './box.js';
import { boardStyles } from './styles.js';
import type { BoardPosition } from './types.js';

type BoardCellsProps = {
  columns: number;
  rows: number;
  rowHeight: number;
  /** Where the item held will land. */
  target: BoardPosition | undefined;
  targetRef: Ref<HTMLDivElement>;
};

/**
 * The board's cells, drawn while an item is moved, resized or dragged in, with the ones it will take
 * lit: how many columns wide and rows tall it will be is there to be counted.
 */
export const BoardCells = ({
  columns,
  rows,
  rowHeight,
  target,
  targetRef,
}: BoardCellsProps) => (
  <div aria-hidden>
    {Array.from({ length: columns * rows }, (_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const isTarget =
        target !== undefined &&
        column >= target.column &&
        column < target.column + target.columnSpan &&
        row >= target.row &&
        row < target.row + target.rowSpan;
      return (
        <div
          key={index}
          data-lit={isTarget || undefined}
          className={boardStyles({ isTarget }).square()}
          style={boxOf(
            { column, row, columnSpan: 1, rowSpan: 1 },
            columns,
            rowHeight,
          )}
        />
      );
    })}
    {target !== undefined && (
      // Draws nothing: it is what the board scrolls to.
      <div
        ref={targetRef}
        className={boardStyles().landing()}
        style={boxOf(target, columns, rowHeight)}
      >
        <div className={boardStyles().landingEnd()} />
        <div className={boardStyles().landingEnd()} />
      </div>
    )}
  </div>
);
BoardCells.displayName = 'BoardCells';
