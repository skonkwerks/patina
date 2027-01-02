'use client';

import { type CSSProperties, useLayoutEffect, useState } from 'react';

/** The columns of a `Table` that remain visible while it scrolls horizontally. */
export type StickyColumns = Readonly<{
  /**
   * The number of columns at the start that remain visible. The selection column remains visible
   * with them and is not counted. Defaults to `0`.
   */
  first?: number;
  /** The number of columns at the end that remain visible. Defaults to `0`. */
  last?: number;
}>;

/** The sticky columns as the cells read them: counts of every column, the selection's included. */
export type StickyLayout = Readonly<{
  first: number;
  last: number;
  /** The number of columns, `0` until the table is measured. */
  columnCount: number;
}>;

/**
 * The narrowest the scrolled part of the table gets beside its sticky columns, in pixels. Where
 * there is less, no column sticks, since the others could hardly be read: every column scrolls.
 */
const MIN_SCROLLED_WIDTH = 148;

const START_WIDTH = '--patina-sticky-start-width';
const END_WIDTH = '--patina-sticky-end-width';
const START_EDGE = '--patina-sticky-start-edge';
const END_EDGE = '--patina-sticky-end-edge';
const startInset = (index: number) => `--patina-sticky-start-${String(index)}`;
const endInset = (index: number) => `--patina-sticky-end-${String(index)}`;

/** Where a cell or a heading sticks: its side, its inset, and whether its group ends with it. */
type StickyPlace = Readonly<{
  side: 'start' | 'end';
  isEdge: boolean;
  style: CSSProperties;
}>;

/**
 * Where the cell at `index` that spans `span` columns sticks, or null where it scrolls. Its inset is
 * a variable on the scroller, so a column resized beside it moves it without rendering it again.
 */
export const stickyPlace = (
  { first, last, columnCount }: StickyLayout,
  index: number,
  span = 1,
): StickyPlace | null => {
  if (index + span <= first) {
    return {
      side: 'start',
      isEdge: index + span === first,
      style: { insetInlineStart: `var(${startInset(index)}, auto)` },
    };
  }
  const after = columnCount - index - span;
  if (after >= 0 && after + span <= last) {
    return {
      side: 'end',
      isEdge: after + span === last,
      style: { insetInlineEnd: `var(${endInset(after)}, auto)` },
    };
  }
  return null;
};

/** The sum of the widths before each column: where each starts. */
const offsetsOf = (widths: readonly number[]) => {
  let offset = 0;
  return widths.map((width) => {
    const start = offset;
    offset += width;
    return start;
  });
};

const sum = (widths: readonly number[]) =>
  widths.reduce((total, width) => total + width, 0);

/** Sticks a heading in its place. React renders a heading without its index, so it is set here. */
const placeHeading = (heading: HTMLElement, place: StickyPlace | null) => {
  heading.style.insetInlineStart = String(place?.style.insetInlineStart ?? '');
  heading.style.insetInlineEnd = String(place?.style.insetInlineEnd ?? '');
  if (place === null) {
    delete heading.dataset.sticky;
    delete heading.dataset.stickyEdge;
    return;
  }
  heading.dataset.sticky = place.side;
  if (place.isEdge) {
    heading.dataset.stickyEdge = place.side;
  } else {
    delete heading.dataset.stickyEdge;
  }
};

/**
 * Keeps the sticky columns in place until the function it returns is called. It writes where each
 * sticks as variables on the scroller, which the cells' styles read, with the scroller's scroll
 * padding, so a cell the keyboard reaches is brought clear of them.
 */
const watchStickyColumns = (
  scroller: HTMLElement,
  head: HTMLTableSectionElement,
  { first, last }: Pick<StickyLayout, 'first' | 'last'>,
  onColumnCount: (columnCount: number) => void,
) => {
  const names = [
    START_WIDTH,
    END_WIDTH,
    START_EDGE,
    END_EDGE,
    ...Array.from({ length: first }, (_, index) => startInset(index)),
    ...Array.from({ length: last }, (_, index) => endInset(index)),
  ];
  const headings = () => [...(head.rows[0]?.cells ?? [])];
  let canStick = false;

  // A group's edge is drawn only while columns are scrolled under it.
  const drawEdges = () => {
    const scrolled = Math.abs(scroller.scrollLeft);
    const range = scroller.scrollWidth - scroller.clientWidth;
    scroller.style.setProperty(
      START_EDGE,
      String(canStick && scrolled >= 1 ? 1 : 0),
    );
    scroller.style.setProperty(
      END_EDGE,
      String(canStick && scrolled < range - 1 ? 1 : 0),
    );
  };

  const observed = new Set<Element>();
  const measure = () => {
    const cells = headings();
    // Each heading is observed once: to observe one again would report it again, without end.
    for (const cell of cells) {
      if (!observed.has(cell)) {
        observed.add(cell);
        resizes.observe(cell);
      }
    }
    for (const cell of observed) {
      if (!cell.isConnected) {
        observed.delete(cell);
        resizes.unobserve(cell);
      }
    }
    const widths = cells.map((cell) => cell.getBoundingClientRect().width);
    const atStart = widths.slice(0, first);
    const atEnd = widths.slice(Math.max(widths.length - last, 0)).reverse();
    const startWidth = sum(atStart);
    const endWidth = last === 0 ? 0 : sum(atEnd);
    canStick =
      startWidth + endWidth + MIN_SCROLLED_WIDTH <= scroller.clientWidth;
    offsetsOf(atStart).forEach((offset, index) => {
      scroller.style.setProperty(
        startInset(index),
        canStick ? `${String(offset)}px` : 'auto',
      );
    });
    offsetsOf(atEnd).forEach((offset, index) => {
      scroller.style.setProperty(
        endInset(index),
        canStick ? `${String(offset)}px` : 'auto',
      );
    });
    const startPadding = `${String(canStick ? startWidth : 0)}px`;
    const endPadding = `${String(canStick ? endWidth : 0)}px`;
    scroller.style.setProperty(START_WIDTH, startPadding);
    scroller.style.setProperty(END_WIDTH, endPadding);
    scroller.style.scrollPaddingInline = `${startPadding} ${endPadding}`;
    const layout = { first, last, columnCount: cells.length };
    cells.forEach((cell, index) => {
      placeHeading(cell, stickyPlace(layout, index));
    });
    onColumnCount(cells.length);
    drawEdges();
  };
  const resizes = new ResizeObserver(measure);
  // A column added, removed or moved: its heading may be as wide as the one it replaces.
  const changes = new MutationObserver(measure);
  resizes.observe(scroller);
  changes.observe(head, { childList: true, subtree: true });
  scroller.addEventListener('scroll', drawEdges, { passive: true });
  measure();
  return () => {
    resizes.disconnect();
    changes.disconnect();
    scroller.removeEventListener('scroll', drawEdges);
    for (const name of names) {
      scroller.style.removeProperty(name);
    }
    scroller.style.scrollPaddingInline = '';
    for (const heading of headings()) {
      placeHeading(heading, null);
    }
  };
};

/**
 * Keeps a table's sticky columns in place while it has any. It returns the number of columns, which
 * the cells at the end are counted from.
 */
export const useStickyColumns = ({
  scroller,
  table,
  first,
  last,
}: Readonly<{
  scroller: HTMLElement | null;
  table: HTMLTableElement | null;
  first: number;
  last: number;
}>): number => {
  const [columnCount, setColumnCount] = useState(0);

  useLayoutEffect(() => {
    const head = table?.tHead;
    return scroller && head && first + last > 0
      ? watchStickyColumns(scroller, head, { first, last }, setColumnCount)
      : undefined;
  }, [scroller, table, first, last]);

  return columnCount;
};
