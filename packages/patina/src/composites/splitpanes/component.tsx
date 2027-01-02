'use client';

import {
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';

import { SplitPanesContext } from './context.js';
import type { SplitPaneSize } from './rules.js';
import { createPaneStore } from './store.js';
import { splitPanesStyles, type StackBelow } from './styles.js';

export type SplitPanesProps = {
  /** The panes, as `SplitPane`s. */
  children: ReactNode;
  /**
   * Whether the panes are side by side (`horizontal`) or one above the other (`vertical`). Vertical
   * panes need a container with a height. Defaults to `horizontal`.
   */
  orientation?: 'horizontal' | 'vertical';
  /**
   * The width of the component under which horizontal panes are stacked, each as tall as its
   * content, without dividers: `sm` is 480 pixels, `md` is 640 and `lg` is 800. Defaults to `md`.
   */
  stackBelow?: StackBelow;
  /** Called with the sizes of the panes by `id` while a divider moves. */
  onResize?: (sizes: Map<string, SplitPaneSize>) => void;
  /**
   * Called with the sizes of the panes by `id` when a divider has moved, such as to store them. A
   * pane without a size of its own, which takes the remaining room, is left out. A collapsed pane
   * has the size that it expands to.
   */
  onResizeEnd?: (sizes: Map<string, SplitPaneSize>) => void;
  /** Additional CSS classes for the component. */
  className?: string;
};

/**
 * Areas that share a width or a height, with a divider between each two that users move to resize
 * them. It fills its container.
 */
export const SplitPanes = ({
  children,
  orientation = 'horizontal',
  stackBelow = 'md',
  onResize,
  onResizeEnd,
  className,
}: SplitPanesProps) => {
  const [store] = useState(createPaneStore);
  // The app can reorder or remove panes, which registers none of the others again.
  useLayoutEffect(() => store.measure(), [store, children]);
  const report = useCallback(
    (phase: 'move' | 'end') => {
      const call = phase === 'move' ? onResize : onResizeEnd;
      call?.(store.sizes());
    },
    [store, onResize, onResizeEnd],
  );
  const value = useMemo(
    () => ({ store, orientation, stackBelow, onResize: report }),
    [store, orientation, stackBelow, report],
  );
  const styles = splitPanesStyles({ orientation, stackBelow });
  return (
    <SplitPanesContext value={value}>
      <div className={styles.root({ className })}>
        <div className={styles.panes()}>{children}</div>
      </div>
    </SplitPanesContext>
  );
};
