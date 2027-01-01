'use client';

import { useState } from 'react';

const NONE: ReadonlySet<string> = new Set();

/**
 * The segments with no name on the chart, which the legend must give: those `missing` one now, and
 * those that missed one since `basis`, what the labels are placed by, last changed. The legend takes
 * its height from a plot that fills its card, and a smaller ring may leave a label room again; were
 * its item to go then, the ring would grow, the label would go, and so on without end.
 */
export const useUnnamed = (
  missing: readonly string[],
  basis: string,
): ReadonlySet<string> => {
  const [kept, setKept] = useState({ basis, keys: NONE });
  const before = kept.basis === basis ? kept.keys : NONE;
  const isNew = missing.some((key) => !before.has(key));
  const keys = isNew ? new Set([...before, ...missing]) : before;
  if (isNew || kept.basis !== basis) {
    setKept({ basis, keys });
  }
  return keys;
};
