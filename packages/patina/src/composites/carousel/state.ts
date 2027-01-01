import { useState } from 'react';
import type { Key } from 'react-aria-components';

import {
  askedPlace,
  currentIndex,
  followedPlace,
  openingPlace,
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

/**
 * Manages the current slide of a `Carousel` or `MediaViewer`. The slide is tracked by its `id`, so
 * adding or removing other slides does not change it. When the current slide is removed, the slide
 * that takes its position is displayed. Use `current` to read the slide and `turnTo` to change it.
 */
export const useCarouselState = <T extends CarouselItem>({
  items,
  defaultCurrentId,
}: CarouselStateOptions<T>): CarouselState<T> => {
  const ids = items.map((item) => item.id);
  const [place, setPlace] = useState(() => openingPlace(ids, defaultCurrentId));
  // The set changed under the place: the slide it was on moved, left, or arrived at last. Set
  // while rendering, as React allows for state that follows from the previous render, and only
  // when it differs (`followedPlace` gives back the same place when nothing is to change).
  const followed = followedPlace(ids, place);
  if (followed !== place) {
    setPlace(followed);
  }
  const index = currentIndex(ids, followed);
  return {
    items,
    index,
    current: items[index],
    turnBy: (step) => setPlace((at) => turnedPlace(ids, at, step)),
    turnTo: (id) => setPlace((at) => askedPlace(ids, at, id)),
  };
};
