'use client';

import { useState } from 'react';

import { useMessages } from '../../internal/messages.js';
import type { SelectionTrayItem } from './component.js';

/**
 * What the tray says politely as its items change: the one that came or went, by its name, and how
 * many there are now; for several at once, only how many. Nothing for the items it starts with.
 */
export const useTrayStatus = (
  items: readonly SelectionTrayItem[],
  maxCount: number,
): string => {
  const words = useMessages().selectionTray;
  const [seen, setSeen] = useState(items);
  const [status, setStatus] = useState('');
  const added = items.filter(({ id }) => !seen.some((old) => old.id === id));
  const removed = seen.filter(({ id }) => !items.some((now) => now.id === id));
  const isRenamed = items.some(({ id, name }) =>
    seen.some((old) => old.id === id && old.name !== name),
  );
  // State that follows from the previous render, set right here, as React allows.
  if (added.length + removed.length === 0 && isRenamed) {
    setSeen(items);
  }
  if (added.length + removed.length > 0) {
    const count = words.countText(items.length, maxCount);
    const [change] = [...added, ...removed];
    // One in the place of another is said as the one that came.
    const isOne = added.length <= 1 && removed.length <= 1;
    setSeen(items);
    setStatus(
      change === undefined || !isOne
        ? count
        : added.length > 0
          ? words.addedText(change.name, count)
          : words.removedText(change.name, count),
    );
  }
  return status;
};
