import type { ReactNode } from 'react';

/** What the app wrote, where it wrote plain words; anything else may hold a control. */
export const wordsOf = (node: ReactNode) =>
  typeof node === 'string' || typeof node === 'number'
    ? String(node)
    : undefined;
