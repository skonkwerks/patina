import type { BoardLayout, BoardPlacement, BoardPosition } from './types.js';

const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isCount = (value: unknown, least: number): value is number =>
  Number.isSafeInteger(value) && Number(value) >= least;

const positionFrom = (value: unknown): BoardPosition | undefined => {
  if (!isObject(value)) {
    return undefined;
  }
  const { column, row, columnSpan, rowSpan } = value;
  return isCount(column, 0) &&
    isCount(row, 0) &&
    isCount(columnSpan, 1) &&
    isCount(rowSpan, 1)
    ? { column, row, columnSpan, rowSpan }
    : undefined;
};

const placementFrom = (value: unknown): BoardPlacement | undefined => {
  const position = positionFrom(value);
  if (position === undefined || !isObject(value)) {
    return undefined;
  }
  const { id, byColumns } = value;
  if (typeof id !== 'string') {
    return undefined;
  }
  const narrower: Record<number, BoardPosition> = {};
  for (const [key, given] of Object.entries(
    isObject(byColumns) ? byColumns : {},
  )) {
    const place = positionFrom(given);
    if (isCount(Number(key), 1) && place !== undefined) {
      narrower[Number(key)] = place;
    }
  }
  return Object.keys(narrower).length === 0
    ? { id, ...position }
    : { id, ...position, byColumns: narrower };
};

const parsed = (saved: unknown): unknown => {
  if (typeof saved !== 'string') {
    return saved;
  }
  try {
    const value: unknown = JSON.parse(saved);
    return value;
  } catch {
    return undefined;
  }
};

/**
 * Reads a layout an app saved, from the browser's storage or its own server: the JSON text, or the
 * value already parsed. With nothing saved, or something that is not a layout, it gives `fallback`,
 * the layout a new person starts with. A placement it cannot read is left out, and so is a second
 * one of the same item. An empty layout is one a person emptied, so it is kept.
 */
export const parseBoardLayout = (
  saved: unknown,
  fallback: BoardLayout,
): BoardLayout => {
  const value = parsed(saved);
  if (!Array.isArray(value)) {
    return fallback;
  }
  const given: readonly unknown[] = value;
  const placements = new Map<string, BoardPlacement>();
  for (const item of given) {
    const placement = placementFrom(item);
    if (placement !== undefined && !placements.has(placement.id)) {
      placements.set(placement.id, placement);
    }
  }
  return given.length > 0 && placements.size === 0
    ? fallback
    : [...placements.values()];
};
