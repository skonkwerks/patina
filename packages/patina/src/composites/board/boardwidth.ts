'use client';

import { type RefObject, useEffect, useState } from 'react';

/** The board's width in pixels, which decides how many columns it has; unknown until measured. */
export const useBoardWidth = (board: RefObject<HTMLElement | null>) => {
  const [width, setWidth] = useState<number | undefined>(undefined);
  useEffect(() => {
    const element = board.current;
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setWidth(entry.contentRect.width);
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [board]);
  return width;
};
