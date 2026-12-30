import { describe, expect, it } from 'vitest';

import { arranged, insert, type Placed, stepped, tidied } from './places.js';
import type { BoardPosition } from './types.js';

const at = (
  id: string,
  column: number,
  row: number,
  columnSpan = 1,
  rowSpan = 2,
): Placed => ({ id, column, row, columnSpan, rowSpan });

/** The board drawn as rows of ids, `.` where nothing stands. */
const drawn = (places: readonly Placed[], columns: number) => {
  const rows = Math.max(...places.map((place) => place.row + place.rowSpan));
  return Array.from({ length: rows }, (_row, row) =>
    Array.from({ length: columns }, (_column, column) => {
      const here = places.filter(
        (place) =>
          column >= place.column &&
          column < place.column + place.columnSpan &&
          row >= place.row &&
          row < place.row + place.rowSpan,
      );
      expect(here.length).toBeLessThanOrEqual(1);
      return here[0]?.id ?? '.';
    }).join(''),
  );
};

const moved = (
  places: readonly Placed[],
  id: string,
  to: Partial<BoardPosition>,
  columns: number,
) => {
  const from = places.find((place) => place.id === id);
  return from === undefined
    ? places
    : arranged(places, id, 'move', { ...from, ...to }, columns);
};

describe('moving an item', () => {
  const pair = [at('a', 0, 0, 2), at('b', 2, 0, 2)];
  const column = [at('a', 0, 0), at('b', 0, 2), at('c', 0, 4)];

  it('changes places with the one beside it, of the same size or smaller', () => {
    expect(drawn(moved(pair, 'a', { column: 2 }, 4), 4)).toEqual([
      'bbaa',
      'bbaa',
    ]);
    const mixed = [at('a', 0, 0, 2), at('b', 2, 0), at('c', 3, 0)];
    expect(drawn(moved(mixed, 'a', { column: 2 }, 4), 4)).toEqual([
      'bcaa',
      'bcaa',
    ]);
  });

  it('moves the one beside it down when it does not fit in the place left', () => {
    expect(drawn(moved(pair, 'a', { column: 1 }, 4), 4)).toEqual([
      '.aa.',
      '.aa.',
      '..bb',
      '..bb',
    ]);
  });

  it('changes places with the one under it and the one over it', () => {
    expect(drawn(moved(column, 'a', { row: 1 }, 1), 1).join('')).toBe('bbaacc');
    expect(drawn(moved(column, 'c', { row: 2 }, 1), 1).join('')).toBe('aaccbb');
    expect(drawn(moved(column, 'a', { row: 9 }, 1), 1).join('')).toBe('bbccaa');
  });

  it('leaves every item where it was when it comes back', () => {
    expect(moved(column, 'b', {}, 1)).toBe(column);
  });

  it('stays on the board', () => {
    expect(drawn(moved(pair, 'b', { column: 9, row: -4 }, 4), 4)).toEqual([
      'aabb',
      'aabb',
    ]);
  });
});

describe('resizing an item', () => {
  const pair = [at('a', 0, 0), at('b', 1, 0)];
  const resized = (columnSpan: number, rowSpan: number) =>
    arranged(
      pair,
      'a',
      'resize',
      { ...at('a', 0, 0), columnSpan, rowSpan },
      2,
      { columnSpan: 1, rowSpan: 2 },
    );

  it('moves the one beside it down, and no further than the board is wide', () => {
    expect(drawn(resized(2, 2), 2)).toEqual(['aa', 'aa', '.b', '.b']);
    expect(drawn(resized(7, 2), 2)).toEqual(['aa', 'aa', '.b', '.b']);
  });

  it('stops at the least it can be', () => {
    expect(resized(0, 1)).toBe(pair);
  });

  it('keeps its first column as it grows past the end edge', () => {
    const wide = arranged(pair, 'b', 'resize', at('b', 1, 0, 2), 2);
    expect(wide).toBe(pair);
  });
});

describe('an arrow press', () => {
  // The second item is tall, so the first step into it alone would change nothing.
  const tall = [at('a', 0, 0, 1, 1), at('b', 0, 1, 1, 6), at('c', 1, 0)];
  const press = (
    id: string,
    kind: 'move' | 'resize',
    direction: 'left' | 'right' | 'up' | 'down',
  ) => {
    const from = tall.find((place) => place.id === id);
    const to =
      from === undefined
        ? undefined
        : stepped(tall, id, kind, from, direction, 2);
    return to === undefined
      ? undefined
      : drawn(arranged(tall, id, kind, to, 2), 2);
  };

  it('always moves the item that way', () => {
    expect(
      press('a', 'move', 'down')
        ?.map((row) => row[0])
        .join(''),
    ).toBe('bbbbbba');
    expect(
      press('b', 'move', 'up')
        ?.map((row) => row[0])
        .join(''),
    ).toBe('bbbbbba');
    expect(press('a', 'move', 'right')?.[0]).toBe('ba');
  });

  it('does nothing at an edge or at the least size', () => {
    expect(press('a', 'move', 'up')).toBeUndefined();
    expect(press('a', 'move', 'left')).toBeUndefined();
    expect(press('b', 'move', 'down')).toBeUndefined();
    expect(press('a', 'resize', 'up')).toBeUndefined();
    expect(press('c', 'resize', 'right')).toBeUndefined();
  });
});

describe('putting an item on the board', () => {
  const board = [at('a', 0, 0, 2, 4)];

  it('takes the place of the one it is over, or goes under it', () => {
    expect(drawn(insert(at('n', 0, 1), board), 2)[0]).toBe('n.');
    expect(drawn(insert(at('n', 0, 2), board), 2)[4]).toBe('n.');
  });
});

describe('places that overlap or leave gaps', () => {
  it('are put right', () => {
    const given = [at('a', 0, 3, 2), at('b', 1, 3), at('c', 0, 20)];
    expect(drawn(tidied(given), 2)).toEqual(['aa', 'aa', 'cb', 'cb']);
  });
});
