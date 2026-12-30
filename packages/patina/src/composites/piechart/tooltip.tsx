import {
  type RefObject,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Overlay, useLocale, useOverlayPosition } from 'react-aria';

import { TOOLTIP_GAP } from '../cartesianchart/tooltip.js';
import { type Slice, tooltipPlacement } from './geometry.js';
import type { pieChartStyles } from './styles.js';
import { TooltipWords } from './words.js';

type SliceTooltipProps = Omit<
  Parameters<typeof TooltipWords>[0],
  'headerId' | 'close' | 'segment'
> &
  Readonly<{
    slice: Slice;
    /** Where that point is in the plot, which moves with new data or a new size. */
    at: Readonly<{ x: number; y: number }> | undefined;
    /** The point beside the slice. */
    anchorRef: RefObject<HTMLDivElement | null>;
    styles: ReturnType<typeof pieChartStyles>;
  }>;

/**
 * The tooltip beside the slice pointed at. React Aria places it, over the page, on the other side
 * where the window has no room; it moves with its slice as the page or the plot scrolls, and is not
 * seen while its slice is scrolled out of view. It is inert: the pointer passes through it, the live
 * readout says its words, and a link the app puts in it is reached once the tooltip is pinned. Each
 * slice has one of its own (`key`), so it is placed anew.
 */
export const SliceTooltip = ({
  slice,
  at,
  anchorRef,
  ...words
}: SliceTooltipProps) => {
  const { direction } = useLocale();
  const overlayRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(true);
  const position = useOverlayPosition({
    targetRef: anchorRef,
    overlayRef,
    placement: tooltipPlacement(slice),
    offset: TOOLTIP_GAP,
    isOpen: true,
  });
  const follow = useEffectEvent(() => position.updatePosition());
  const [x, y] = [at?.x, at?.y];
  useLayoutEffect(() => follow(), [x, y]);
  useEffect(() => {
    const onScroll = () => follow();
    // A scroll does not bubble: each scroller around the chart is heard on its way down.
    window.addEventListener('scroll', onScroll, {
      capture: true,
      passive: true,
    });
    return () =>
      window.removeEventListener('scroll', onScroll, { capture: true });
  }, []);
  useEffect(() => {
    const anchor = anchorRef.current;
    if (anchor === null) {
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      setIsInView(entries.at(-1)?.isIntersecting ?? true);
    });
    observer.observe(anchor);
    return () => observer.disconnect();
  }, [anchorRef]);
  return (
    <Overlay disableFocusManagement>
      <div
        ref={overlayRef}
        inert
        dir={direction}
        {...position.overlayProps}
        className={words.styles.tooltip({
          width: words.options?.width ?? 'md',
          placement: 'outside',
          className: isInView ? undefined : 'invisible',
        })}
      >
        <TooltipWords {...words} segment={slice.segment} />
      </div>
    </Overlay>
  );
};
