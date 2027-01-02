'use client';

import { createContext, use } from 'react';

import type { PaneStore } from './store.js';
import type { StackBelow } from './styles.js';

type SplitPanesValue = Readonly<{
  store: PaneStore;
  orientation: 'horizontal' | 'vertical';
  stackBelow: StackBelow;
  /** Reports the sizes, as a divider moves and once it has. */
  onResize: (phase: 'move' | 'end') => void;
}>;

export const SplitPanesContext = createContext<SplitPanesValue | null>(null);

export const useSplitPanes = () => {
  const value = use(SplitPanesContext);
  if (value === null) {
    throw new Error('A SplitPane must be inside a SplitPanes.');
  }
  return value;
};
