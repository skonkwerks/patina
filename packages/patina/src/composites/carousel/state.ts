'use client';

import { useCallback, useReducer } from 'react';
import type { Key } from 'react-aria-components';

import {
  askedPlace,
  currentIndex,
  followedPlace,
  openingPlace,
  type Place,
  turnedPlace,
} from './rules.js';

/** A slide. Extend the type with the data that the slide renders. */
export type CarouselItem = Readonly<{
  /** A unique identifier. It must not change when the set changes. */
  id: Key;
}>;

/** The state of a carousel, returned by `useCarouselState`. */
export type CarouselState<T extends CarouselItem> = Readonly<{
  /** The slides, in order. */
  items: readonly T[];
  /** The zero-based index of the current slide. `0` for an empty set. */
  index: number;
  /** The current slide. `undefined` for an empty set. */
  current: T | undefined;
  /** Moves to the previous (`-1`) or next (`1`) slide. No effect past the first or last slide. */
  turnBy: (step: -1 | 1) => void;
  /**
   * Moves to the slide with the given `id`. If the slide is not in the set yet, such as one added in
   * the same event handler, it is displayed when it arrives, unless the slide is changed before.
   */
  turnTo: (id: Key) => void;
}>;

/** The options of `useCarouselState`. */
export type CarouselStateOptions<T extends CarouselItem> = Readonly<{
  /** The slides, in order. The set can change at any time. */
  items: readonly T[];
  /**
   * The `id` of the initial slide. If the slide is not in the set yet, it is displayed when it
   * arrives, unless the user has changed the slide. Defaults to the first slide.
   */
  defaultCurrentId?: Key;
}>;

/** A change of the place: the set changed, a step to a neighbor, or a slide asked for. */
type Turn =
  | Readonly<{ type: 'follow' }>
  | Readonly<{ type: 'step'; step: -1 | 1 }>
  | Readonly<{ type: 'ask'; id: Key }>;

const turned = (ids: readonly Key[], at: Place, turn: Turn): Place => {
  // First where the carousel is in this set, which may have changed since the last turn.
  const place = followedPlace(ids, at);
  switch (turn.type) {
    case 'step':
      return turnedPlace(ids, place, turn.step);
    case 'ask':
      return askedPlace(ids, place, turn.id);
    default:
      return place;
  }
};

/**
 * Manages the current slide of a `Carousel` or `MediaViewer`. The slide is tracked by its `id`, so
 * adding or removing other slides does not change it. When the current slide is removed, the slide
 * that takes its position is displayed. Use `current` to read the slide and `turnTo` to change it.
 * `turnBy` and `turnTo` are the same functions on every render, so an effect can depend on them.
 */
export const useCarouselState = <T extends CarouselItem>({
  items,
  defaultCurrentId,
}: CarouselStateOptions<T>): CarouselState<T> => {
  const ids = items.map((item) => item.id);
  // React runs this render's reducer over the turns asked for since the last one, so each is read
  // against the set as it is now, and the functions that ask need not know the set.
  const [place, dispatch] = useReducer(
    (at: Place, turn: Turn) => turned(ids, at, turn),
    defaultCurrentId,
    (id) => openingPlace(ids, id),
  );
  // The set changed under the place: the slide it was on moved, left, or arrived at last. Asked
  // while rendering, as React allows for state that follows from the previous render, and only
  // when it differs (`followedPlace` gives back the same place when nothing is to change).
  const followed = followedPlace(ids, place);
  if (followed !== place) {
    dispatch({ type: 'follow' });
  }
  const index = currentIndex(ids, followed);
  const turnBy = useCallback(
    (step: -1 | 1) => dispatch({ type: 'step', step }),
    [],
  );
  const turnTo = useCallback((id: Key) => dispatch({ type: 'ask', id }), []);
  return { items, index, current: items[index], turnBy, turnTo };
};
