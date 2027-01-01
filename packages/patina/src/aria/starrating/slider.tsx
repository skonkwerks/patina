'use client';

import { type KeyboardEvent, useId, useState } from 'react';
import { mergeProps, useFocusRing, useHover } from 'react-aria';
import { Focusable, useLocale } from 'react-aria-components';

import { focusRing } from '../../internal/focus.js';
import { Spinner } from '../../spinner/index.js';
import { Tooltip, TooltipTrigger } from '../tooltip/index.js';
import Star from './star.js';
import { starRatingStyles } from './styles.js';

/**
 * The most stars a rating has; 0 is no rating. An app's own rating shortcuts, such as a viewer's
 * digits, and its checks of a stored rating count up to it.
 */
export const STAR_RATING_MAX = 5;

/** The stars of a rating, from 1 to `STAR_RATING_MAX`. */
export const STARS = Array.from(
  { length: STAR_RATING_MAX },
  (_, index) => index + 1,
);

type SliderProps = {
  rating: number;
  valueText: (value: number) => string;
  'aria-label': string;
  disabledReason: string | undefined;
  isDisabled: boolean;
  isPending: boolean;
  pendingText: string | undefined;
  size: 'sm' | 'md' | undefined;
  className: string | undefined;
  /** Sets the rating, from 0 to 5. */
  onSet: (next: number) => void;
};

/** The rating a key sets from `value`, or none for a key the rating does not take. */
const ratingForKey = (
  key: string,
  value: number,
  isRightToLeft: boolean,
): number | undefined => {
  const forward = isRightToLeft ? 'ArrowLeft' : 'ArrowRight';
  const back = isRightToLeft ? 'ArrowRight' : 'ArrowLeft';
  if (key === forward || key === 'ArrowUp') {
    return Math.min(value + 1, STAR_RATING_MAX);
  }
  if (key === back || key === 'ArrowDown') {
    return Math.max(value - 1, 0);
  }
  if (key === 'Home') {
    return 0;
  }
  if (key === 'End') {
    return STAR_RATING_MAX;
  }
  const digit = /^[0-9]$/.test(key) ? Number(key) : undefined;
  return digit !== undefined && digit <= STAR_RATING_MAX ? digit : undefined;
};

/**
 * A sidecar of `StarRating`, private to the family: the rating that can be changed, a slider from 0
 * to 5 drawn as stars. React Aria Components has no rating, and its `Slider` neither sets the star
 * pressed exactly nor clears the rating on a second press of it, and drops the focus while
 * disabled; so the slider is built on React Aria's own hooks: `useFocusRing` for the shared focus
 * ring by React Aria's focus-visible state, `useHover` for the preview, and each star's `usePress`
 * and `useHover` (`star.tsx`). A press on a star moves the focus to the rating, the star's
 * focusable ancestor, by the browser's own pointer-down, as a press on a slider's track does. This
 * relies on React Aria's implementation (react-aria 3.54.0, `usePress` stops the pointer-down and
 * the mouse-down from going on but prevents neither); check it on every upgrade: the `Default`
 * story fails if the press stops moving the focus. With a reason it cannot be changed, it stays
 * focusable and the reason shows on hover and focus, through React Aria Components' tooltip trigger
 * (`Focusable`); disabled with no reason, it leaves the Tab order, as a disabled button does. While
 * pending it keeps the focus, is reported disabled and is described by its pending words, as a
 * pending `IconToggle` is. A key it takes is prevented whenever it has the focus, so a host's own
 * shortcuts skip it; while it is pending or disabled, the key changes nothing, as a press does not.
 */
const C = ({
  rating,
  valueText,
  'aria-label': ariaLabel,
  disabledReason,
  isDisabled: isDisabledAlone,
  isPending,
  pendingText,
  size,
  className,
  onSet,
}: SliderProps) => {
  const { direction } = useLocale();
  const pendingId = useId();
  const [previewed, setPreviewed] = useState<number>();
  const hasReason = disabledReason !== undefined && disabledReason !== '';
  const isDisabled = hasReason || isDisabledAlone;
  // Nothing changes the rating while it is disabled or its write is on its way.
  const isFixed = isDisabled || isPending;
  const { focusProps, isFocusVisible } = useFocusRing();
  // Never disabled: React Aria's useHover ends its hover when it is disabled and starts none
  // while the pointer stays inside, so a preview set after a write is answered under the pointer
  // would outlast the pointer's leaving.
  const { hoverProps } = useHover({
    onHoverEnd: () => setPreviewed(undefined),
  });
  const styles = starRatingStyles({ size, isDisabled, isPending });
  const shown = isFixed ? rating : (previewed ?? rating);
  const set = (next: number) => {
    if (next !== rating) {
      onSet(next);
    }
  };
  return (
    <TooltipTrigger isDisabled={!hasReason} delay={0}>
      {/* The Tab stop: disabled with no reason, the trigger's Focusable takes the rating out of
          the Tab order. */}
      <Focusable isDisabled={isDisabled && !hasReason}>
        {/* Exception to React Aria first, approved by the owner on 2026-12-25: React Aria
            Components has no rating control, and its Slider and RadioGroup cannot give the press
            on a star, the clearing press, and the focusable disabled state a rating needs; the
            control is built on React Aria's hooks instead. */}
        <div
          // eslint-disable-next-line no-restricted-syntax -- Exception to React Aria first, approved by the owner on 2026-12-25 (see the comment above).
          role='slider'
          aria-label={ariaLabel}
          aria-valuemin={0}
          aria-valuemax={STAR_RATING_MAX}
          aria-valuenow={rating}
          aria-valuetext={valueText(rating)}
          aria-orientation='horizontal'
          aria-disabled={isFixed || undefined}
          aria-describedby={isPending ? pendingId : undefined}
          data-pending={isPending || undefined}
          className={styles.root({
            className: [focusRing({ isFocusVisible }), className],
          })}
          {...mergeProps(focusProps, hoverProps, {
            onKeyDown: (event: KeyboardEvent) => {
              if (event.altKey || event.ctrlKey || event.metaKey) {
                return;
              }
              const next = ratingForKey(event.key, rating, direction === 'rtl');
              if (next !== undefined) {
                event.preventDefault();
                if (!isFixed) {
                  // The key shows its own outcome, not the preview, until the mouse moves on.
                  setPreviewed(undefined);
                  set(next);
                }
              }
            },
          })}
        >
          {STARS.map((star) => {
            const isFilled = star <= shown;
            return (
              <Star
                key={star}
                star={star}
                isFilled={isFilled}
                isDisabled={isFixed}
                className={isFilled ? styles.filled() : styles.star()}
                onPreview={setPreviewed}
                onPress={(pressed) => {
                  // The press shows its own outcome, not the preview, until the mouse moves on.
                  setPreviewed(undefined);
                  set(pressed === rating ? 0 : pressed);
                }}
              />
            );
          })}
          {pendingText !== undefined && (
            // The spinner's square, kept whenever the rating can be pending, so nothing beside it
            // moves when a write starts or ends. Without a name, the spinner is decoration: the
            // pending words, which describe the rating, already say it.
            <span className={styles.pending()}>
              {isPending && <Spinner size={size === 'sm' ? 'sm' : 'md'} />}
              <span id={pendingId} className='sr-only'>
                {isPending ? pendingText : undefined}
              </span>
            </span>
          )}
        </div>
      </Focusable>
      {hasReason && <Tooltip>{disabledReason}</Tooltip>}
    </TooltipTrigger>
  );
};

C.displayName = 'StarRatingSlider';
export default C;
