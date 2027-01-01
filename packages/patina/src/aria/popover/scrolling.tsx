'use client';

import { type ReactNode, useCallback, useRef, useState } from 'react';
import { tv } from 'tailwind-variants';

import { ScrollBars } from '../../scrollbars/bars.js';
import { Popover, type PopoverProps } from './component.js';

const scrollingPopoverStyles = tv({
  slots: {
    popover: 'flex flex-col overflow-hidden',
    scroller: 'scrollbar-drawn min-h-0 flex-1 overflow-auto',
  },
});

export type ScrollingPopoverProps = Omit<PopoverProps, 'children'> & {
  /** The popover's dialog. */
  children: ReactNode;
  /** The padding and layout of what scrolls, inside the popover. */
  scrollerClassName?: string;
};

/**
 * A popover whose dialog scrolls in it, under the scrollbar Patina draws, once the window is too
 * short for it. Private to the package: `DatePicker`, `DateRangePicker`, `TimeRangePicker` and
 * `StateDetails` open in it. React Aria makes a popover tall for a moment each time it places it,
 * then puts the focused element back where it was in the element given as `scrollRef`, so what
 * scrolls is given to it, and stands around the dialog, which may hold the focus itself.
 */
export const ScrollingPopover = ({
  children,
  className,
  scrollerClassName,
  ...props
}: ScrollingPopoverProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  // Memoized, so a render does not detach what scrolls from its scrollbar and attach it again.
  const ref = useCallback((element: HTMLDivElement | null) => {
    scrollRef.current = element;
    setScroller(element);
  }, []);
  const styles = scrollingPopoverStyles();
  return (
    <Popover
      {...props}
      scrollRef={scrollRef}
      className={styles.popover({ className })}
    >
      <div
        ref={ref}
        className={styles.scroller({ className: scrollerClassName })}
      >
        {children}
      </div>
      <ScrollBars scroller={scroller} layer='overlay' />
    </Popover>
  );
};
