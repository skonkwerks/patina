'use client';

import { useEffect, useRef, useState } from 'react';
import { useIsSSR } from 'react-aria';

/**
 * The plot's size, as its box is laid out: measured after layout, so the page is not laid out
 * twice. Until then it is as wide as `initialWidth`, or as `minWidth` when that is wider, and 0
 * without one. While the page is rendered on a server and hydrated, it stays 0 for a plot that the
 * server would draw otherwise than the browser does (`isBrowserOnly`).
 */
export const usePlotSize = ({
  initialWidth = 0,
  minWidth = 0,
  isBrowserOnly = false,
}: {
  initialWidth?: number | undefined;
  minWidth?: number | undefined;
  isBrowserOnly?: boolean;
} = {}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<
    Readonly<{ width: number; height: number }> | undefined
  >(undefined);
  const isServer = useIsSSR();
  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setMeasured({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const width =
    initialWidth > 0 && !(isServer && isBrowserOnly)
      ? Math.max(initialWidth, minWidth)
      : 0;
  return [ref, measured ?? { width, height: 0 }] as const;
};
