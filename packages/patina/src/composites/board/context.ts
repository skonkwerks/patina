'use client';

import { createContext, type RefObject, use } from 'react';

import type { ArrangeKind, Direction } from './places.js';
import type { BoardEntry } from './types.js';

/** How a person is moving or resizing an item: with the pointer, or a step at a time. */
export type ArrangeMeans = 'pointer' | 'steps';

/** What an item's controls ask of the board it is on. */
export type BoardActions = Readonly<{
  isReadOnly: boolean;
  /** What is being moved or resized, if anything is. */
  arranging:
    | Readonly<{
        id: string;
        kind: ArrangeKind;
        means: ArrangeMeans;
        /** Whether its control is in the end half of the board, so what it opens goes to the start. */
        isPastMiddle: boolean;
      }>
    | undefined;
  begin: (id: string, kind: ArrangeKind, means: ArrangeMeans) => void;
  /** The pointer has gone this far from where it took the item, in pixels of the board. */
  dragTo: (x: number, y: number) => void;
  step: (direction: Direction) => void;
  /** Keeps the change. */
  finish: () => void;
  cancel: () => void;
  remove: (id: string) => void;
  board: RefObject<HTMLDivElement | null>;
}>;

export const BoardActionsContext = createContext<BoardActions | null>(null);

/** The item a `BoardItem` stands for, and the box the board gives it. */
export type BoardCellValue = Readonly<{
  entry: BoardEntry;
  cell: RefObject<HTMLDivElement | null>;
}>;

export const BoardCellContext = createContext<BoardCellValue | null>(null);

/** The board and the item a part of a `BoardItem` belongs to. */
export const useBoardCell = () => {
  const actions = use(BoardActionsContext);
  const value = use(BoardCellContext);
  if (actions === null || value === null) {
    throw new Error('A BoardItem must be what a Board draws for an item.');
  }
  return { ...actions, ...value };
};
