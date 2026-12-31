import { type ReactNode, useState } from 'react';

import { CompareContext } from './comparecontext.js';
import { MAX_COMPARED } from './comparemax.js';
import type { Picture } from './pictures.js';

/** Holds the pictures picked to compare, above every page, so they stay as the visitor moves on. */
export const CompareProvider = ({ children }: { children: ReactNode }) => {
  const [picked, setPicked] = useState<readonly Picture[]>([]);
  return (
    <CompareContext
      value={{
        picked,
        isFull: picked.length >= MAX_COMPARED,
        pick: (picture) => setPicked((all) => [...all, picture]),
        remove: (id) =>
          setPicked((all) => all.filter((picture) => picture.id !== id)),
        clear: () => setPicked([]),
      }}
    >
      {children}
    </CompareContext>
  );
};
