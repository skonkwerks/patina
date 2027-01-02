'use client';

import { useLayoutEffect } from 'react';

import { headOf } from './sticky.js';

const HEADER_HEIGHT = '--patina-sticky-header-height';
const HEADER_EDGE = '--patina-sticky-header-edge';
const SCROLLBAR_WIDTH = '--patina-table-scrollbar-width';
const SCROLLBAR_HEIGHT = '--patina-table-scrollbar-height';

/**
 * Keeps the rows clear of the sticky header until the function it returns is called. It writes the
 * header's height as the scroller's scroll padding, so a row the keyboard reaches is brought under
 * the header rather than behind it, and as a variable on the viewport, which the headings' scroll
 * margin reads, since they are never behind it. It also writes whether rows are scrolled under the
 * header, which its shadow reads, and the room the browser's own scrollbars take, which the sticky
 * columns' edges keep clear of.
 */
const watchStickyHeader = (
  viewport: HTMLElement,
  scroller: HTMLElement,
  head: HTMLElement,
) => {
  const measure = () => {
    const height = `${String(head.getBoundingClientRect().height)}px`;
    viewport.style.setProperty(HEADER_HEIGHT, height);
    scroller.style.scrollPaddingBlockStart = height;
    viewport.style.setProperty(
      SCROLLBAR_WIDTH,
      `${String(scroller.offsetWidth - scroller.clientWidth)}px`,
    );
    viewport.style.setProperty(
      SCROLLBAR_HEIGHT,
      `${String(scroller.offsetHeight - scroller.clientHeight)}px`,
    );
  };
  const drawEdge = () => {
    viewport.style.setProperty(
      HEADER_EDGE,
      String(scroller.scrollTop >= 1 ? 1 : 0),
    );
  };
  const resizes = new ResizeObserver(measure);
  resizes.observe(head);
  resizes.observe(scroller);
  scroller.addEventListener('scroll', drawEdge, { passive: true });
  measure();
  drawEdge();
  return () => {
    resizes.disconnect();
    scroller.removeEventListener('scroll', drawEdge);
    viewport.style.removeProperty(HEADER_HEIGHT);
    viewport.style.removeProperty(HEADER_EDGE);
    viewport.style.removeProperty(SCROLLBAR_WIDTH);
    viewport.style.removeProperty(SCROLLBAR_HEIGHT);
    scroller.style.scrollPaddingBlockStart = '';
  };
};

/** Keeps a table's rows clear of its sticky header, which CSS keeps in place. */
export const useStickyHeader = ({
  viewport,
  scroller,
  table,
}: Readonly<{
  /** The element around the scroller. */
  viewport: HTMLElement | null;
  scroller: HTMLElement | null;
  /** The table; null where its header is not sticky. */
  table: HTMLTableElement | null;
}>) => {
  useLayoutEffect(() => {
    const head = headOf(table);
    return viewport && scroller && head
      ? watchStickyHeader(viewport, scroller, head)
      : undefined;
  }, [viewport, scroller, table]);
};
