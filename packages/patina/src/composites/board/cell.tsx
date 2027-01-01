'use client';

import { type CSSProperties, type ReactNode, useMemo, useRef } from 'react';

import { BoardCellContext } from './context.js';
import type { BoardEntry } from './types.js';

type BoardCellProps = {
  entry: BoardEntry;
  style: CSSProperties;
  className: string;
  children: ReactNode;
};

/** The box the board gives an item, and the item it is, for the `BoardItem` in it. */
export const BoardCell = ({
  entry,
  style,
  className,
  children,
}: BoardCellProps) => {
  const cell = useRef<HTMLDivElement>(null);
  const value = useMemo(() => ({ entry, cell }), [entry]);
  return (
    <div
      ref={cell}
      data-board-item={entry.id}
      style={style}
      className={className}
    >
      <BoardCellContext value={value}>{children}</BoardCellContext>
    </div>
  );
};
BoardCell.displayName = 'BoardCell';
