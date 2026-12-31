import { createContext } from 'react';

import type { Picture } from './pictures.js';

export type CompareContextValue = Readonly<{
  /** The pictures picked to compare, in the order they were picked. */
  picked: readonly Picture[];
  /** Whether the set is full, so no other picture can be picked. */
  isFull: boolean;
  pick: (picture: Picture) => void;
  remove: (id: string) => void;
  clear: () => void;
}>;

export const CompareContext = createContext<CompareContextValue | null>(null);
