'use client';

import { type ReactNode, useState } from 'react';

import { ScrollBars } from '../../scrollbars/bars.js';
import type { timeRangePickerStyles } from './styles.js';

type TimeRangePaneProps = Readonly<{
  /** The fields of the kind chosen. */
  children: ReactNode;
  styles: ReturnType<typeof timeRangePickerStyles>;
}>;

/**
 * The pane of the kind chosen, which scrolls between the choice of kind and the buttons in a window
 * too short for it, under the scrollbar Patina draws.
 */
const C = ({ children, styles }: TimeRangePaneProps) => {
  const [pane, setPane] = useState<HTMLDivElement | null>(null);
  return (
    <div className={styles.paneFrame()}>
      <div ref={setPane} className={styles.pane()}>
        {children}
      </div>
      <ScrollBars scroller={pane} layer='overlay' />
    </div>
  );
};

C.displayName = 'TimeRangePickerPane';
export default C;
