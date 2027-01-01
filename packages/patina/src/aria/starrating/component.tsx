'use client';

import { IconStar, IconStarFilled } from '@tabler/icons-react';
import { useState } from 'react';

import Slider, { STAR_RATING_MAX, STARS } from './slider.js';
import { starRatingStyles } from './styles.js';

export { STAR_RATING_MAX };

type StarRatingBaseProps = {
  /** The rating, from `0` for none to `5` (controlled). */
  value?: number;
  /** The initial rating (uncontrolled). Defaults to 0. */
  defaultValue?: number;
  /** Returns the rating as text for assistive technology, such as "3 stars" or "No rating". */
  valueText: (value: number) => string;
  /** The size of the stars. Use `sm` with `isReadOnly`. Defaults to `md`. */
  size?: 'sm' | 'md';
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/** The pending state of a rating that can be changed: not pending, or pending with its words. */
type StarRatingPendingProps =
  | { isPending?: false; pendingText?: undefined }
  | {
      /**
       * Whether a change is being saved. A progress indicator is displayed after the stars, and the
       * rating cannot be changed.
       */
      isPending: boolean;
      /**
       * The description for assistive technology while `isPending` is `true`, such as "Saving".
       * Required with `isPending`. Space for the progress indicator is reserved whenever it is set.
       */
      pendingText: string;
    };

export type StarRatingProps = StarRatingBaseProps &
  (
    | ({
        isReadOnly?: false;
        /** The accessible name. Required unless `isReadOnly` is set. */
        'aria-label': string;
        /** Called with the new rating. */
        onChange?: (value: number) => void;
        /**
         * The explanation of why the rating cannot be changed, displayed in a tooltip. Setting it
         * disables the rating, which stays focusable.
         */
        disabledReason?: string;
        /** Whether the rating is disabled and removed from the tab order. Defaults to `false`. */
        isDisabled?: boolean;
      } & StarRatingPendingProps)
    | {
        /** Whether the rating is displayed as an image instead of a control. */
        isReadOnly: true;
        'aria-label'?: undefined;
        onChange?: undefined;
        disabledReason?: undefined;
        isDisabled?: undefined;
        isPending?: undefined;
        pendingText?: undefined;
      }
  );

/**
 * A rating from one to five stars. Selecting the current rating again clears it. With
 * `isReadOnly`, it displays a rating.
 */
export const StarRating = ({
  value,
  defaultValue = 0,
  valueText,
  size,
  className,
  ...props
}: StarRatingProps) => {
  const [ownValue, setOwnValue] = useState(defaultValue);
  const rating = value ?? ownValue;

  if (props.isReadOnly) {
    const styles = starRatingStyles({ size, isInteractive: false });
    return (
      <span
        role='img'
        aria-label={valueText(rating)}
        className={styles.root({ className })}
      >
        {STARS.map((star) =>
          star <= rating ? (
            <IconStarFilled
              key={star}
              aria-hidden
              className={styles.filled()}
            />
          ) : (
            <IconStar key={star} aria-hidden className={styles.star()} />
          ),
        )}
      </span>
    );
  }

  return (
    <Slider
      rating={rating}
      valueText={valueText}
      aria-label={props['aria-label']}
      disabledReason={props.disabledReason}
      isDisabled={props.isDisabled ?? false}
      isPending={props.isPending ?? false}
      pendingText={props.pendingText}
      size={size}
      className={className}
      onSet={(next) => {
        setOwnValue(next);
        props.onChange?.(next);
      }}
    />
  );
};
