import type { ReactNode } from 'react';

import type { CarouselItem } from './state.js';

/**
 * The aspect ratio of the frame, as a width and height in any unit. Slides with another ratio are
 * fitted inside the frame.
 */
export type CarouselShape = Readonly<{
  /** The relative width. */
  width: number;
  /** The relative height. */
  height: number;
}>;

/** The state passed to `renderSlide`. */
export type CarouselSlideState = Readonly<{
  /** Whether the slide is displayed, rather than rendered in advance as a neighbor. */
  isCurrent: boolean;
}>;

/** The indicator below the frame: dots for two to nine slides, or a slider for more. */
export type CarouselIndicator<T extends CarouselItem> = Readonly<{
  /** The accessible name of the slider, such as "Photo". */
  scrubberLabel: string;
  /**
   * Renders the square thumbnail of a slide, displayed above the slider while the pointer is over
   * it.
   */
  renderThumbnail: (item: T) => ReactNode;
}>;

/**
 * The attribute an element in a slide carries while a press on it is its own, such as a zoomed
 * picture that pans by a drag: a press there starts no drag of the carousel's strip.
 */
export const CAROUSEL_OWN_DRAG = 'data-carousel-own-drag';
