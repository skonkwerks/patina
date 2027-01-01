'use client';

import { useCallback, useState } from 'react';

type Sizes = ReadonlyMap<string, Readonly<{ width: number; height: number }>>;

/**
 * The labels' sizes, by their segment's key, as the browser lays them out, and the `ref` that
 * measures a label (which names its segment in `data-segment`): again when its words, its font or
 * the reader's text size changes.
 */
export const useLabelSizes = () => {
  const [sizes, setSizes] = useState<Sizes>(() => new Map());
  const measure = useCallback((element: HTMLElement | null) => {
    const key = element?.dataset.segment;
    if (element === null || key === undefined) {
      return;
    }
    const observer = new ResizeObserver(() => {
      const size = { width: element.offsetWidth, height: element.offsetHeight };
      setSizes((before) => {
        const known = before.get(key);
        return known?.width === size.width && known.height === size.height
          ? before
          : new Map(before).set(key, size);
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [measure, sizes] as const;
};
