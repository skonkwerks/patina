import { describe, expect, it } from 'vitest';

import {
  addToBoard,
  columnsAt,
  layoutWith,
  placesAt,
  removeFromBoard,
} from './layout.js';
import { parseBoardLayout } from './saved.js';
import type { BoardEntry, BoardLayout } from './types.js';

const items: readonly BoardEntry[] = [
  { id: 'sales', title: 'Sales', columnSpan: 2, minColumnSpan: 2 },
  { id: 'orders', title: 'Orders' },
  { id: 'returns', title: 'Returns' },
];

const layout: BoardLayout = [
  { id: 'sales', column: 1, row: 0, columnSpan: 3, rowSpan: 2 },
  { id: 'orders', column: 0, row: 0, columnSpan: 1, rowSpan: 2 },
];

const at = (columns: number) => ({ items, columns, fullColumns: 4 });

/** The ids in order, each with its place: column, row, columns taken. */
const summary = (given: BoardLayout, columns: number) =>
  placesAt(given, at(columns)).map(
    ({ id, column, row, columnSpan }) =>
      `${id} ${String(column)},${String(row)} x${String(columnSpan)}`,
  );

describe('the columns that fit', () => {
  it('are all, half or one of them, by the width', () => {
    expect([undefined, 720, 719, 440, 439].map((w) => columnsAt(w, 4))).toEqual(
      [4, 4, 2, 2, 1],
    );
    expect(columnsAt(500, 12)).toBe(6);
    expect(columnsAt(500, 1)).toBe(1);
  });
});

describe('a narrower board', () => {
  it('keeps the order and the share of the width', () => {
    expect(summary(layout, 4)).toEqual(['orders 0,0 x1', 'sales 1,0 x3']);
    expect(summary(layout, 2)).toEqual(['orders 0,0 x1', 'sales 0,2 x2']);
    expect(summary(layout, 1)).toEqual(['orders 0,0 x1', 'sales 0,2 x1']);
  });

  it('keeps its own arrangement, and leaves the full width as it was', () => {
    const [orders, sales] = placesAt(layout, at(1));
    if (orders === undefined || sales === undefined) {
      throw new Error('Both items are on the board.');
    }
    const turned = layoutWith(
      layout,
      [
        { ...sales, row: 0 },
        { ...orders, row: 2 },
      ],
      at(1),
    );
    expect(summary(turned, 1)).toEqual(['sales 0,0 x1', 'orders 0,2 x1']);
    expect(summary(turned, 4)).toEqual(summary(layout, 4));
    expect(summary(turned, 2)).toEqual(summary(layout, 2));
    // An item added since then goes under the ones arranged there.
    const added = addToBoard(
      turned,
      { id: 'returns', title: '' },
      { items, columns: 4 },
    );
    expect(summary(added, 1).at(-1)).toBe('returns 0,4 x1');
  });

  it('leaves no gap above an item without a place of its own there', () => {
    const position = { column: 0, row: 0, columnSpan: 1, rowSpan: 2 };
    const half = layout.map((placement) =>
      placement.id === 'orders'
        ? { ...placement, byColumns: { 2: position } }
        : { ...placement, columnSpan: 2 },
    );
    const returns = { ...position, id: 'returns', row: 2 };
    expect(summary([...half, returns], 2)).toEqual([
      'orders 0,0 x1',
      'returns 1,0 x1',
      'sales 0,2 x1',
    ]);
  });

  it('gives an item dropped there a place at the full width too', () => {
    const places = [
      { id: 'returns', column: 0, row: 0, columnSpan: 1, rowSpan: 2 },
      ...placesAt(layout, at(1)).map((p) => ({ ...p, row: p.row + 2 })),
    ];
    const dropped = layoutWith(layout, places, at(1));
    expect(summary(dropped, 1)[0]).toBe('returns 0,0 x1');
    expect(summary(dropped, 4)).toEqual([
      ...summary(layout, 4),
      'returns 0,2 x1',
    ]);
  });
});

describe('adding and removing', () => {
  it('adds in the first place that fits, once, and removes', () => {
    const [sales] = items;
    if (sales === undefined) {
      throw new Error('There are items.');
    }
    const without = removeFromBoard(layout, 'sales');
    expect(summary(without, 4)).toEqual(['orders 0,0 x1']);
    const added = addToBoard(without, sales, { items, columns: 4 });
    expect(summary(added, 4)).toEqual(['orders 0,0 x1', 'sales 1,0 x2']);
    expect(addToBoard(added, sales, { items, columns: 4 })).toBe(added);
    const narrow = addToBoard(
      added,
      { id: 'returns', title: '' },
      { items, columns: 3 },
    );
    expect(narrow.at(-1)).toMatchObject({ column: 0, row: 2 });
  });
});

describe('an item that names no width', () => {
  it('takes a third of the board', () => {
    const plain = { id: 'plain', title: 'Plain' };
    const widthAt = (columns?: number) =>
      addToBoard([], plain, { items: [plain], columns })[0]?.columnSpan;
    expect([undefined, 12, 4, 1].map(widthAt)).toEqual([2, 4, 1, 1]);
  });
});

describe('a saved layout', () => {
  it('comes back as it was, from text or a parsed value', () => {
    const narrow = layout.map((placement) => ({
      ...placement,
      byColumns: { 1: { column: 0, row: 0, columnSpan: 1, rowSpan: 2 } },
    }));
    expect(parseBoardLayout(JSON.stringify(narrow), [])).toEqual(narrow);
    expect(parseBoardLayout(narrow, [])).toEqual(narrow);
    expect(parseBoardLayout('[]', layout)).toEqual([]);
  });

  it('gives the fallback when it is not one', () => {
    for (const saved of [null, undefined, '', '{', '{}', 7, [{ id: 'a' }]]) {
      expect(parseBoardLayout(saved, layout)).toBe(layout);
    }
  });

  it('is drawn at once however far down it puts an item', () => {
    const far = layout.map((placement) => ({
      ...placement,
      row: Number.MAX_SAFE_INTEGER,
    }));
    expect(summary(parseBoardLayout(far, []), 4)).toEqual(summary(layout, 4));
  });

  it('leaves out what it cannot read, and an item the app no longer has', () => {
    const saved = [
      ...layout,
      { ...layout[0] },
      { id: 'orders2', column: -1, row: 0, columnSpan: 1, rowSpan: 1 },
      { id: 'retired', column: 0, row: 0, columnSpan: 4, rowSpan: 9 },
    ];
    const read = parseBoardLayout(saved, []);
    expect(read.map(({ id }) => id)).toEqual(['sales', 'orders', 'retired']);
    expect(summary(read, 4)).toEqual(summary(layout, 4));
  });
});
