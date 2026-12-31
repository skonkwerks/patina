import { use } from 'react';

import { CompareContext } from './comparecontext.js';

/** The pictures picked to compare, and the ways to change them. */
export const useCompare = () => {
  const value = use(CompareContext);
  if (value === null) {
    throw new Error('useCompare is called outside CompareProvider');
  }
  return value;
};
