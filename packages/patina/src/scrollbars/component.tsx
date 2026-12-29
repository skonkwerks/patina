import { type ReactNode, useState } from 'react';

import { ScrollBars, type ScrollBarsProps } from './bars.js';
import { scrollAreaStyles } from './styles.js';

export type ScrollAreaProps = {
  /** What scrolls. */
  children: ReactNode;
  /** The root's size and place, such as `max-h-96`, or `min-h-0 flex-1` in a column. */
  className?: string;
  /** The layer the area stands on, whose muted text color draws the thumb: `surface` unless given. */
  layer?: ScrollBarsProps['layer'];
  /**
   * The area's name, for an area whose content holds nothing the keyboard can reach: the viewport
   * becomes a named region the keyboard can reach and scroll. An area whose content holds a link,
   * a button or a field leaves it out; the keyboard scrolls it from inside.
   */
  'aria-label'?: string;
  /** The id of the element that names the area, in place of `aria-label`. */
  'aria-labelledby'?: string;
};

/**
 * A small area that may scroll, such as a list of years beside a timeline or a short panel of
 * text, with the thin scrollbar Patina draws in place of the browser's: shown while the pointer is
 * over it, while it scrolls and while the keyboard's focus is inside, hidden at rest (`ScrollBars`).
 * Where Patina draws no scrollbar (a touch screen, forced colors), the browser's own stays. It is
 * for small areas: a page's main area or a long feed keeps the browser's scrollbar.
 *
 * It scrolls vertically. Its content stays out of the end gutter where the bars stand. Hiding the
 * browser's scrollbar overrides a person's system setting to always show scrollbars, and dragging
 * the thumb of a scroller that snaps snaps at each step.
 */
export const ScrollArea = ({
  children,
  className,
  layer,
  'aria-label': label,
  'aria-labelledby': labelledBy,
}: ScrollAreaProps) => {
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const isFocusable = label !== undefined || labelledBy !== undefined;
  const styles = scrollAreaStyles({ isFocusable });
  return (
    <div className={styles.root({ className })}>
      <div
        ref={setViewport}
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
