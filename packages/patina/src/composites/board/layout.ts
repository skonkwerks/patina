import {
  closeGaps,
  firstFree,
  inReadingOrder,
  kept,
  type LeastSpans,
  type Placed,
  rowsOf,
  tidied,
} from './places.js';
import type {
  BoardEntry,
  BoardLayout,
  BoardPlacement,
  BoardPosition,
} from './types.js';

/** How many columns a board has at its full width when the app does not say. */
export const DEFAULT_COLUMNS = 6;

/** The width, in pixels, under which the board has half its columns. */
const HALF_BELOW = 720;

/** The width, in pixels, under which the board has one column. */
const ONE_BELOW = 440;

/** How many columns fit a board of this width; all of them until it is measured. */
export const columnsAt = (width: number | undefined, fullColumns: number) => {
  if (width === undefined || width >= HALF_BELOW) {
    return fullColumns;
  }
  return width < ONE_BELOW ? 1 : Math.ceil(fullColumns / 2);
};

/** A number of columns out of the full width's, as the same share of fewer. */
const scaled = (span: number, columns: number, fullColumns: number) =>
  Math.max(1, Math.ceil((span * columns) / fullColumns));

/** The least an item can take while the board has this many columns. */
export const leastSpansOf = (
  entry: BoardEntry | undefined,
  columns: number,
  fullColumns: number,
): LeastSpans => ({
  columnSpan: scaled(entry?.minColumnSpan ?? 1, columns, fullColumns),
  rowSpan: entry?.minRowSpan ?? 1,
});

/** The size an item starts at while the board has this many columns. */
export const startSpansOf = (
  entry: BoardEntry,
  columns: number,
  fullColumns: number,
): LeastSpans => {
  const least = leastSpansOf(entry, columns, fullColumns);
  return {
    columnSpan: Math.min(
      columns,
      Math.max(
        least.columnSpan,
        scaled(
          entry.columnSpan ?? Math.round(fullColumns / 3),
          columns,
          fullColumns,
        ),
      ),
    ),
    rowSpan: Math.max(least.rowSpan, entry.rowSpan ?? 2),
  };
};

type Widths = Readonly<{
  items: readonly BoardEntry[];
  columns: number;
  fullColumns: number;
}>;

const positionOf = ({
  column,
  row,
  columnSpan,
  rowSpan,
}: BoardPosition): BoardPosition => ({ column, row, columnSpan, rowSpan });

/**
 * Where each item stands while the board has `columns` columns: the places a person gave them at
 * that width, and for the rest, places worked out from the full width's, in the same order and at
 * the same share of the width. A placement whose item is not in `items` is left out.
 */
export const placesAt = (
  layout: BoardLayout,
  { items, columns, fullColumns }: Widths,
): readonly Placed[] => {
  const entries = new Map(items.map((entry) => [entry.id, entry]));
  const known = new Map(
    layout
      .filter((placement) => entries.has(placement.id))
      .map((placement) => [placement.id, placement]),
  );
  const keptAt = (id: string, position: BoardPosition, count: number) =>
    kept(
      { id, ...positionOf(position) },
      count,
      leastSpansOf(entries.get(id), count, fullColumns),
    );
  const full = tidied(
    [...known.values()].map((placement) =>
      keptAt(placement.id, placement, fullColumns),
    ),
  );
  if (columns === fullColumns) {
    return full;
  }
  const given: Placed[] = [];
  const rest: Placed[] = [];
  for (const place of inReadingOrder(full)) {
    const position = known.get(place.id)?.byColumns?.[columns];
    if (position === undefined) {
      rest.push(place);
    } else {
      given.push(keptAt(place.id, position, columns));
    }
  }
  const places = tidied(given);
  // An item with no place of its own at this width goes under the ones that have one.
  const top = rowsOf(places);
  const under: Placed[] = [];
  for (const place of rest) {
    const spans = keptAt(
      place.id,
      { ...place, columnSpan: scaled(place.columnSpan, columns, fullColumns) },
      columns,
    );
    under.push({ id: place.id, ...firstFree(spans, under, columns) });
  }
  return closeGaps([
    ...places,
    ...under.map((place) => ({ ...place, row: place.row + top })),
  ]);
};

/**
 * The layout with the board's items at `places`, kept for the width they were arranged at: the full
 * width's stay as they were when a person arranges the board on a phone. An item new to the layout
 * also gets a place at the full width.
 */
export const layoutWith = (
  layout: BoardLayout,
  places: readonly Placed[],
  widths: Widths,
): BoardLayout => {
  const { items, columns, fullColumns } = widths;
  const added = places.filter(
    (place) => !layout.some((placement) => placement.id === place.id),
  );
  let full = layout;
  if (columns !== fullColumns) {
    for (const { id } of added) {
      const entry = items.find((item) => item.id === id);
      full =
        entry === undefined
          ? full
          : addToBoard(full, entry, { items, columns: fullColumns });
    }
  } else {
    full = [...layout, ...added];
  }
  return full.map((placement) => {
    const place = places.find(({ id }) => id === placement.id);
    if (place === undefined) {
      return placement;
    }
    return columns === fullColumns
      ? { ...placement, ...positionOf(place) }
      : {
          ...placement,
          byColumns: { ...placement.byColumns, [columns]: positionOf(place) },
        };
  });
};

/**
 * The layout with an item added in the first place it fits, at the size it starts at. An item
 * already in it is left where it is. `BoardPalette` does this itself; it is for an app's own way of
 * adding an item.
 */
export const addToBoard = (
  layout: BoardLayout,
  entry: BoardEntry,
  {
    items,
    columns = DEFAULT_COLUMNS,
  }: Readonly<{
    /** Every item there is, as the board has them. */
    items: readonly BoardEntry[];
    /** The board's `columns`, when it sets them. */
    columns?: number;
  }>,
): BoardLayout => {
  if (layout.some((placement) => placement.id === entry.id)) {
    return layout;
  }
  const places = placesAt(layout, { items, columns, fullColumns: columns });
  const spans = startSpansOf(entry, columns, columns);
  const placement: BoardPlacement = {
    id: entry.id,
    ...firstFree(spans, places, columns),
  };
  return [...layout, placement];
};

/**
 * The layout without an item, whose place the others close. A `BoardItem`'s own remove control does
 * this itself; it is for an app's own way of removing an item, such as from a menu.
 */
export const removeFromBoard = (layout: BoardLayout, id: string): BoardLayout =>
  layout.filter((placement) => placement.id !== id);
