'use client';

import { type RefObject, useCallback, useEffect, useState } from 'react';

/** The stretch of the plot in view, in pixels from its left. */
export type VisibleSpan = Readonly<{ from: number; to: number }>;

/** The part of the plot in view, as a box in the frame it scrolls in. */
type VisibleBox = Readonly<Record<'left' | 'top' | 'width' | 'height', number>>;

/**
 * The part in view of a plot that scrolls sideways under its side axis: the stretch of the plot
 * (`span`), and the same part as a box in the frame (`box`), where the tooltip stands, outside what
 * scrolls, so nothing cuts it off. The whole plot, and no box, when it does not scroll. `onScroll`
 * goes on the box that scrolls.
 */
export const useVisibleSpan = (
  frame: RefObject<HTMLElement | null>,
  axis: RefObject<HTMLElement | null>,
  plot: RefObject<HTMLElement | null>,
  isScrollable: boolean,
  isRightToLeft: boolean,
  width: number,
) => {
  const [part, setPart] = useState<
    Readonly<{ span: VisibleSpan; box: VisibleBox }> | undefined
  >(undefined);
  const measure = useCallback(() => {
    if (!frame.current || !axis.current || !plot.current) {
      return;
    }
    const view = frame.current.getBoundingClientRect();
    const side = axis.current.getBoundingClientRect();
    const area = plot.current.getBoundingClientRect();
    const left = Math.max(area.left, isRightToLeft ? view.left : side.right);
    const right = Math.min(area.right, isRightToLeft ? side.left : view.right);
    setPart({
      span: { from: left - area.left, to: right - area.left },
      box: {
        left: left - view.left,
        top: area.top - view.top,
        width: Math.max(0, right - left),
        height: area.height,
      },
    });
  }, [frame, axis, plot, isRightToLeft]);
  // Measured as the frame, the side axis or the plot is laid out at a new size, and as the frame
  // scrolls: a plot at its least width is moved by the axis' labels and keeps its size.
  useEffect(() => {
    if (!isScrollable) {
      return;
    }
    const observer = new ResizeObserver(measure);
    for (const { current } of [frame, axis, plot]) {
      if (current !== null) {
        observer.observe(current);
      }
    }
    return () => observer.disconnect();
  }, [isScrollable, frame, axis, plot, measure]);
  return {
    span: (isScrollable ? part?.span : undefined) ?? { from: 0, to: width },
    box: isScrollable ? part?.box : undefined,
    onScroll: isScrollable ? measure : undefined,
  };
};
