import type { BoardPosition } from './types.js';

/** An item's place at the number of columns the board now has. */
export type Placed = BoardPosition & Readonly<{ id: string }>;

export type Direction = 'left' | 'right' | 'up' | 'down';

/** What is changed: the item's place, or its size. */
export type ArrangeKind = 'move' | 'resize';

/** The least an item can take, in columns and rows. */
export type LeastSpans = Readonly<{ columnSpan: number; rowSpan: number }>;

/** The tallest an item can be made, so that a held key or a long drag stops somewhere. */
const MAX_ROW_SPAN = 24;

/** The furthest row a saved place can name: past any board, and well within exact arithmetic. */
const MAX_ROW = 10_000;

const overlaps = (a: BoardPosition, b: BoardPosition) =>
  a.column < b.column + b.columnSpan &&
  b.column < a.column + a.columnSpan &&
  a.row < b.row + b.rowSpan &&
  b.row < a.row + a.rowSpan;

const isFree = (place: BoardPosition, taken: readonly BoardPosition[]) =>
  !taken.some((other) => overlaps(place, other));

const between = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(value, most));

/** The items from the top row down, and from the start edge in a row, as they are read. */
export const inReadingOrder = <Place extends BoardPosition>(
  places: readonly Place[],
): Place[] => [...places].sort((a, b) => a.row - b.row || a.column - b.column);

/** The first row under every item. */
export const rowsOf = (places: readonly BoardPosition[]) =>
  Math.max(0, ...places.map((place) => place.row + place.rowSpan));

/** The place moved down past every item it would stand on. */
const pushedDown = <Place extends BoardPosition>(
  place: Place,
  taken: readonly BoardPosition[],
): Place => {
  let result = place;
  for (;;) {
    const under = result;
    const hit = taken.find((other) => overlaps(under, other));
    if (hit === undefined) {
      return result;
    }
    result = { ...result, row: hit.row + hit.rowSpan };
  }
};

/** Closes the gaps: every item goes up to the ones above it in its columns. In reading order. */
export const closeGaps = (places: readonly Placed[]): Placed[] => {
  const closed: Placed[] = [];
  for (const place of inReadingOrder(places)) {
    const above = closed.filter(
      (other) =>
        place.column < other.column + other.columnSpan &&
        other.column < place.column + place.columnSpan,
    );
    closed.push({ ...place, row: rowsOf(above) });
  }
  return inReadingOrder(closed);
};

/** A place that stays on the board and is no smaller than the item can be. */
export const kept = <Place extends BoardPosition>(
  place: Place,
  columns: number,
  least: LeastSpans = { columnSpan: 1, rowSpan: 1 },
): Place => {
  const columnSpan = between(
    place.columnSpan,
    Math.min(least.columnSpan, columns),
    columns,
  );
  return {
    ...place,
    columnSpan,
    rowSpan: between(place.rowSpan, least.rowSpan, MAX_ROW_SPAN),
    column: between(place.column, 0, columns - columnSpan),
    row: between(place.row, 0, MAX_ROW),
  };
};

/** The items with none over another and no gaps, whatever places they were given. */
export const tidied = (places: readonly Placed[]): Placed[] => {
  const settled: Placed[] = [];
  for (const place of inReadingOrder(places)) {
    settled.push(pushedDown(place, settled));
  }
  return closeGaps(settled);
};

/** The first place an item of this size fits, read from the top. */
export const firstFree = (
  spans: LeastSpans,
  places: readonly BoardPosition[],
  columns: number,
): BoardPosition => {
  const columnSpan = Math.min(spans.columnSpan, columns);
  for (let row = 0; ; row += 1) {
    for (let column = 0; column + columnSpan <= columns; column += 1) {
      const place = { column, row, columnSpan, rowSpan: spans.rowSpan };
      if (isFree(place, places)) {
        return place;
      }
    }
  }
};

/** Gives `held` its place, and moves the items it lands on down out of its way. */
const makeRoom = (held: Placed, others: readonly Placed[]) => {
  const settled = [held];
  for (const other of inReadingOrder(others)) {
    settled.push(pushedDown(other, settled));
  }
  return closeGaps(settled);
};

/**
 * Puts an item on the board at `held`. Over the upper half of another item it takes that item's
 * place, and the item moves down; over the lower half it goes under it.
 */
export const insert = (held: Placed, others: readonly Placed[]): Placed[] => {
  const above = others.filter(
    (other) =>
      overlaps(held, other) && held.row >= other.row + other.rowSpan / 2,
  );
  return makeRoom({ ...held, row: Math.max(held.row, rowsOf(above)) }, others);
};

/**
 * The items that `held` lands on, moved sideways into the place it left, so that two items side by
 * side change places. Nothing when they do not all fit there.
 */
const swapped = (
  held: Placed,
  from: Placed,
  others: readonly Placed[],
): Placed[] | undefined => {
  const settled = [held, ...others.filter((other) => !overlaps(held, other))];
  for (const other of others.filter((place) => overlaps(held, place))) {
    const free = Array.from({ length: from.columnSpan }, (_, index) => ({
      ...other,
      column: from.column + index,
    })).find(
      (place) =>
        place.column + place.columnSpan <= from.column + from.columnSpan &&
        overlaps(place, from) &&
        isFree(place, settled),
    );
    if (free === undefined) {
      return undefined;
    }
    settled.push(free);
  }
  return closeGaps(settled);
};

const isSamePlace = (a: BoardPosition, b: BoardPosition) =>
  a.column === b.column &&
  a.row === b.row &&
  a.columnSpan === b.columnSpan &&
  a.rowSpan === b.rowSpan;

/**
 * The board with one item moved or resized to `target`. It is always worked out from the places
 * before the change began, so a drag that comes back leaves every item where it was.
 */
export const arranged = (
  places: readonly Placed[],
  id: string,
  kind: ArrangeKind,
  target: BoardPosition,
  columns: number,
  least?: LeastSpans,
): readonly Placed[] => {
  const from = places.find((place) => place.id === id);
  if (from === undefined) {
    return places;
  }
  const others = places.filter((place) => place.id !== id);
  if (kind === 'resize') {
    // It keeps its first column, so the board's end edge is as wide as it gets.
    const columnSpan = Math.min(target.columnSpan, columns - from.column);
    const sized = kept(
      { ...from, columnSpan, rowSpan: target.rowSpan },
      columns,
      least,
    );
    return isSamePlace(sized, from) ? places : makeRoom(sized, others);
  }
  const held = kept(
    { ...from, column: target.column, row: target.row },
    columns,
    least,
  );
  if (isSamePlace(held, from)) {
    return places;
  }
  return (
    (held.column === from.column ? undefined : swapped(held, from, others)) ??
    insert(held, closeGaps(others))
  );
};

const STEPS = {
  left: { axis: 'column', by: -1 },
  right: { axis: 'column', by: 1 },
  up: { axis: 'row', by: -1 },
  down: { axis: 'row', by: 1 },
} as const;

/**
 * The target one press of an arrow away from where the item now is: the nearest that moves or
 * resizes it that way, since a step into a tall item may change nothing. Nothing at an edge.
 */
export const stepped = (
  places: readonly Placed[],
  id: string,
  kind: ArrangeKind,
  target: BoardPosition,
  direction: Direction,
  columns: number,
  least?: LeastSpans,
): BoardPosition | undefined => {
  const placeAt = (to: BoardPosition) =>
    arranged(places, id, kind, to, columns, least).find(
      (place) => place.id === id,
    );
  const now = placeAt(target);
  if (now === undefined) {
    return undefined;
  }
  const { axis, by } = STEPS[direction];
  const field = kind === 'move' ? axis : (`${axis}Span` as const);
  const furthest =
    kind === 'resize' ? 1 : axis === 'column' ? columns : rowsOf(places);
  for (let step = 1; step <= furthest; step += 1) {
    const to = { ...now, [field]: now[field] + by * step };
    const next = placeAt(to);
    if (next !== undefined && (next[field] - now[field]) * by > 0) {
      return to;
    }
  }
  return undefined;
};
