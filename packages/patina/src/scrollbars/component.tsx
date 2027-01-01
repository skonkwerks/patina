'use client';

import { type ReactNode, type Ref, useMemo, useState } from 'react';
import { mergeRefs } from 'react-aria';

import { ScrollBars, type ScrollBarsProps } from './bars.js';
import { scrollAreaStyles } from './styles.js';

export type ScrollAreaProps = {
  /** The scrolling content. */
  children: ReactNode;
  /** Additional class names for the size, such as `max-h-96`. */
  className?: string;
  /**
   * The surface the area is rendered on, which determines the color of the scrollbar. Defaults to
   * `surface`.
   */
  layer?: ScrollBarsProps['layer'];
  /**
   * The accessible name. Set it when the content has no focusable elements, so that the area can be
   * focused and scrolled with a keyboard.
   */
  'aria-label'?: string;
  /** The `id` of the element that names the area, instead of `aria-label`. */
  'aria-labelledby'?: string;
  /** A ref to the scrolling element. */
  ref?: Ref<HTMLDivElement>;
};

/**
 * A small vertically scrolling area with a thin scrollbar that is displayed on hover, focus and
 * scrolling. Touch devices and forced colors mode use the native scrollbar. Do not use it for the
 * main content of a page.
 */
export const ScrollArea = ({
  children,
  className,
  layer,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  ref,
}: ScrollAreaProps) => {
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  // Memoized, so a render does not detach the viewport from the bars and attach it again.
  const viewportRef = useMemo(
    () => mergeRefs<HTMLDivElement>(setViewport, ref),
    [ref],
  );
  const isFocusable = label !== undefined || labelledBy !== undefined;
  const styles = scrollAreaStyles({ isFocusable });
  return (
    <div className={styles.root({ className })}>
      <div
        ref={viewportRef}
        role={isFocusable ? 'region' : undefined}
        tabIndex={isFocusable ? 0 : undefined}
        aria-label={label}
        aria-labelledby={labelledBy}
        className={styles.viewport()}
      >
        {children}
      </div>
      <ScrollBars scroller={viewport} layer={layer} />
    </div>
  );
};
