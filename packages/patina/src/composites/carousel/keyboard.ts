'use client';

import type { KeyboardEvent } from 'react';
import { useLocale } from 'react-aria-components';

import { isFromWithin, keyTargetOf } from '../../internal/keytarget.js';
import { arrowStep } from './rules.js';
import type { CarouselItem, CarouselState } from './state.js';

/** The options of `useCarouselKeyboard`. */
export type CarouselKeyboardOptions = Readonly<{
  /** Whether an operation is pending, during which all key presses are ignored. Defaults to `false`. */
  isPending?: boolean;
}>;

/**
 * Returns an object with an `onKeyDown` handler that changes the slide with the left and right arrow keys, for an
 * element that contains a carousel. `Carousel` and `MediaViewer` already include it. Key presses
 * with a modifier, and those handled by a control, such as a text field, a slider or a video
 * player, are ignored, as are all key presses while `isPending` is `true`. In right-to-left locales,
 * the direction is reversed.
 */
export const useCarouselKeyboard = <T extends CarouselItem>(
  state: Pick<CarouselState<T>, 'turnBy'>,
  { isPending = false }: CarouselKeyboardOptions = {},
) => {
  const { direction } = useLocale();
  return {
    onKeyDown: (event: KeyboardEvent) => {
      if (isPending || !isFromWithin(event)) {
        return;
      }
      const step = arrowStep(
        {
          key: event.key,
          defaultPrevented: event.defaultPrevented,
          altKey: event.altKey,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          shiftKey: event.shiftKey,
          target: keyTargetOf(event.target),
        },
        direction === 'rtl',
      );
      if (step !== undefined) {
        event.preventDefault();
        state.turnBy(step);
      }
    },
  };
};
