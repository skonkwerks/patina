import type { Key } from 'react-aria-components';

import type { CarouselItem, CarouselState } from '../carousel/index.js';

/**
 * The slides of a `MediaViewerDialog`, with the position managed by the dialog (`items`) or by the
 * application (`state`).
 */
export type MediaViewerDialogSet<T extends CarouselItem> =
  | {
      /** The slides, in order. Pass either `items` or `state`. */
      items: readonly T[];
      /** The `id` of the slide displayed each time the dialog opens. Defaults to the first slide. */
      defaultCurrentId?: Key;
      state?: undefined;
    }
  | {
      items?: undefined;
      defaultCurrentId?: undefined;
      /** The state from `useCarouselState`, to read or change the slide from outside the dialog. Unlike with `items`, the position is retained when the dialog closes. */
      state: CarouselState<T>;
    };
