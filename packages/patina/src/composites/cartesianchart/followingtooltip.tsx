'use client';

import {
  type ReactNode,
  type RefObject,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  type AriaPositionProps,
  Overlay,
  useLocale,
  useOverlayPosition,
} from 'react-aria';

import type { cartesianChartStyles } from './styles.js';
import { TOOLTIP_GAP } from './tooltip.js';

type FollowingTooltipProps = Readonly<{
  /** The element it stands beside, and where that is in the plot, which new data or a new size moves. */
  anchorRef: RefObject<HTMLDivElement | null>;
  at: Readonly<{ x: number; y: number }> | undefined;
  placement: AriaPositionProps['placement'];
  offset?: number;
  width: 'sm' | 'md' | 'lg';
  styles: ReturnType<typeof cartesianChartStyles>;
  children: ReactNode;
}>;

/**
 * The tooltip beside the mark pointed at. React Aria places it, over the page, on the other side
 * where the window has no room; it moves with its mark as the page or the plot scrolls, and is not
 * seen while its mark is scrolled out of view. It is inert: the pointer passes through it, the live
 * readout says its words, and a link the app puts in it is reached once the tooltip is pinned. Each
 * mark has one of its own (`key`), so it is placed anew.
 */
export const FollowingTooltip = ({
  anchorRef,
  at,
  placement = 'top',
  offset = TOOLTIP_GAP,
  width,
  styles,
  children,
}: FollowingTooltipProps) => {
  const { direction } = useLocale();
  const overlayRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(true);
  const position = useOverlayPosition({
    targetRef: anchorRef,
    overlayRef,
    placement,
    offset,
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
        className={styles.tooltip({
          width,
          placement: 'outside',
          className: isInView ? undefined : 'invisible',
        })}
      >
        {children}
      </div>
    </Overlay>
  );
};
