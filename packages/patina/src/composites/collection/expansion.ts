'use client';

import { useState } from 'react';
import type { Key } from 'react-aria-components';

/** What the user expanded (`true`) and collapsed (`false`) during one search. */
type SearchChanges = Readonly<{
  search: string;
  changes: ReadonlyMap<Key, boolean>;
}>;

type ExpansionOptions = Readonly<{
  defaultExpandedKeys: Iterable<Key> | undefined;
  onExpandedChange: ((keys: Set<Key>) => void) | undefined;
  /** The search, written as text; null while there is none. */
  search: string | null;
  /** The rows that contain matches, which a search expands. */
  matchParents: () => readonly Key[];
}>;

/**
 * The expanded rows of a table. A search expands the rows that contain its matches, those loaded
 * during it included. What the user expands or collapses meanwhile holds for that search alone, and
 * their own rows return after it.
 */
export const useExpansion = ({
  defaultExpandedKeys,
  onExpandedChange,
  search,
  matchParents,
}: ExpansionOptions) => {
  const [own, setOwn] = useState<ReadonlySet<Key>>(
    () => new Set(defaultExpandedKeys),
  );
  const [during, setDuring] = useState<SearchChanges | null>(null);
  // Another search starts without the changes of the last, whoever changed it (React allows state
  // that follows from a render).
  if (during !== null && during.search !== search) {
    setDuring(null);
  }
  const changes =
    during?.search === search ? during.changes : new Map<Key, boolean>();
  const expandedKeys = new Set(own);
  if (search !== null) {
    for (const key of matchParents()) {
      expandedKeys.add(key);
    }
    for (const [key, isExpanded] of changes) {
      if (isExpanded) {
        expandedKeys.add(key);
      } else {
        expandedKeys.delete(key);
      }
    }
  }
  return {
    expandedKeys,
    onExpandedChange: (keys: Set<Key>) => {
      if (search === null) {
        setOwn(keys);
      } else {
        const next = new Map(changes);
        for (const key of keys) {
          if (!expandedKeys.has(key)) {
            next.set(key, true);
          }
        }
        for (const key of expandedKeys) {
          if (!keys.has(key)) {
            next.set(key, false);
          }
        }
        setDuring({ search, changes: next });
      }
      onExpandedChange?.(keys);
    },
  };
};
