'use client';

import { type RefObject, useState } from 'react';
import { type DropResult, useDrop, useLocale } from 'react-aria';

import { startSpansOf } from './layout.js';
import { useDraggedItem } from './palettedrag.js';
import { insert, kept, type Placed } from './places.js';
import type { BoardEntry } from './types.js';

type PaletteDropOptions = Readonly<{
  board: RefObject<HTMLDivElement | null>;
  isDisabled: boolean;
  places: readonly Placed[];
  items: readonly BoardEntry[];
  columns: number;
  fullColumns: number;
  pitch: Readonly<{ x: number; y: number }>;
  onDropped: (places: readonly Placed[]) => void;
}>;

type PaletteDrop = Readonly<{
  dropProps: DropResult['dropProps'];
  held: Placed | undefined;
  preview: readonly Placed[] | undefined;
  isExpected: boolean;
}>;

/**
 * An item dragged from a `BoardPalette` over the board, by React Aria's drag and drop. `held` is
 * where it would land, and `preview` the board with it there. `isExpected` says that one of the
 * board's items is being dragged, wherever it is.
 */
export const usePaletteDrop = ({
  board,
  isDisabled,
  places,
  items,
  columns,
  fullColumns,
  pitch,
  onDropped,
}: PaletteDropOptions): PaletteDrop => {
  const { direction } = useLocale();
  const dragged = useDraggedItem();
  const [over, setOver] = useState<Placed | undefined>(undefined);
  const entry = items.find(
    (item) =>
      item.id === dragged && !places.some((place) => place.id === item.id),
  );
  const isExpected = entry !== undefined && !isDisabled;
  const held = isExpected && over?.id === entry.id ? over : undefined;
  const preview = held === undefined ? undefined : insert(held, places);

  // The item stands with its middle under the pointer across, and its title bar under it down.
  const placeAt = (
    item: BoardEntry,
    { x, y }: Readonly<{ x: number; y: number }>,
  ) => {
    const spans = startSpansOf(item, columns, fullColumns);
    const fromStart = direction === 'rtl' ? pitch.x * columns - x : x;
    return kept(
      {
        id: item.id,
        ...spans,
        column: Math.round(fromStart / pitch.x - spans.columnSpan / 2),
        row: Math.floor(y / pitch.y),
      },
      columns,
    );
  };
  const follow = (pointer: Readonly<{ x: number; y: number }>) => {
    if (entry === undefined) {
      return;
    }
    const next = placeAt(entry, pointer);
    if (next.column !== held?.column || next.row !== held.row) {
      setOver(next);
    }
  };

  const { dropProps } = useDrop({
    ref: board,
    isDisabled,
    getDropOperation: (_types, allowed) =>
      isExpected && allowed.includes('copy') ? 'copy' : 'cancel',
    onDropEnter: follow,
    onDropMove: follow,
    onDropExit: () => setOver(undefined),
    onDrop: (event) => {
      setOver(undefined);
      if (entry !== undefined) {
        onDropped(insert(placeAt(entry, event), places));
      }
    },
  });
  return { dropProps, held, preview, isExpected };
};
