'use client';

import { useSyncExternalStore } from 'react';

/*
 * The item being dragged from a palette. A browser keeps a drag's data from the page until the
 * drop, so a board could not otherwise know, while the item is over it, how much room to show.
 */

/** The drag type of an item from a `BoardPalette`; its data is the item's id. */
export const BOARD_ITEM_TYPE = 'application/x-patina-board-item';

let dragged: string | undefined;
const listeners = new Set<() => void>();

/** Says which item is being dragged from a palette; none at the drag's end. */
export const setDraggedItem = (id: string | undefined) => {
  dragged = id;
  for (const listener of listeners) {
    listener();
  }
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The id of the item being dragged from a palette. */
export const useDraggedItem = () =>
  useSyncExternalStore(
    subscribe,
    () => dragged,
    () => undefined,
  );
