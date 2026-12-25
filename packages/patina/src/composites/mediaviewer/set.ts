import type { Key } from 'react-aria-components';

import type { CarouselItem, CarouselState } from '../carousel/index.js';

/**
 * Where a `MediaViewerDialog` is in its set: held by the dialog, from the set and the slide it
 * opens on, or by the caller.
 */
export type MediaViewerDialogSet<T extends CarouselItem> =
  | {
      /** The set, in order. It may change while the dialog is open. */
      items: readonly T[];
      /**
       * The slide the viewer opens on, each time it opens; the first when it names none. A slide
       * the set does not hold yet, such as one in a page still being read, is awaited: the viewer
       * shows the first slide meanwhile, and goes to that one when it first arrives, unless the
       * person has turned the viewer before then.
       */
      defaultCurrentId?: Key;
      state?: undefined;
    }
  | {
      items?: undefined;
      defaultCurrentId?: undefined;
      /**
       * Where the viewer is, held by the caller (`useCarouselState`), as a `MediaViewer`'s caller
       * holds it: for a caller that reads the slide shown as the person turns, such as one that
       * reads more of a set near its ends, or turns the viewer itself. It stays where it was
       * between openings, so the caller turns it to the slide to open on (`turnTo`) as it opens
       * the dialog.
       */
      state: CarouselState<T>;
    };
