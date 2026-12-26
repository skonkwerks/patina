import { IconStar, IconStarFilled } from '@tabler/icons-react';
import { useState } from 'react';

import Slider, { STAR_RATING_MAX, STARS } from './slider.js';
import { starRatingStyles } from './styles.js';

export { STAR_RATING_MAX };

type StarRatingBaseProps = {
  /** The rating, from 0 (none) to 5. */
  value?: number;
  /** The rating it starts with, when it holds its own; 0 when absent. */
  defaultValue?: number;
  /**
   * The rating in the app's words, such as "3 stars" and "No rating": what assistive technology
   * says for it.
   */
  valueText: (value: number) => string;
  /**
   * `md` (the default) for the control; `sm` for a read-only rating in a small space, such as a
   * grid tile.
   */
  size?: 'sm' | 'md';
  /** Layout only. */
  className?: string;
};

/** The pending state of a rating that can be changed: not pending, or pending with its words. */
type StarRatingPendingProps =
  | { isPending?: false; pendingText?: undefined }
  | {
      /**
       * The write a change started is on its way, such as a rating being saved: a spinner stands
       * after the stars, a press or a key changes nothing (a key it takes is still prevented), and
       * the rating keeps the focus and its name and is reported disabled. It shows `value` as it
       * is: it moves when the write is answered and the caller passes the stored rating.
       */
      isPending: boolean;
      /**
       * What the rating says while `isPending`, such as "Saving": its description, said with it
       * and not shown. A rating given it keeps the spinner's square after its stars, pending or
       * not, so nothing beside it moves when a write starts or ends.
       */
      pendingText: string;
    };

export type StarRatingProps = StarRatingBaseProps &
  (
    | ({
        isReadOnly?: false;
        /** The rating's name, such as the vocabulary's word for a rating. */
        'aria-label': string;
        /** Called with the new rating, from 0 (none) to 5. */
        onChange?: (value: number) => void;
        /**
         * Why the rating cannot be changed, shown on hover and focus; while given, nothing changes
         * it, and it stays focusable so the reason can be read. A caller gives the reason alone,
         * and no `isDisabled` beside it.
         */
        disabledReason?: string;
        /**
         * Nothing changes the rating, and it leaves the Tab order, as a disabled `Button` does: for
         * a rating with nothing to say, such as one that waits while a sibling's write is pending.
         */
        isDisabled?: boolean;
      } & StarRatingPendingProps)
    | {
        /** Shows the rating without letting it be changed: a picture named by `valueText`. */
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
 * A rating of one to five stars, or none: a slider from 0 to 5 that is one Tab stop and shows its
 * value as stars. The arrow keys set one star more or less, Home clears it and End sets five, and a
 * digit from 0 to 5 sets that many (0 clears). A press on a star sets that many, and a press on the
 * star already set clears the rating, as photo tools do; while the mouse is over a star, the stars
 * up to it show what a press would set. Assistive technology hears its name and its value in the
 * app's words (`valueText`). With a `disabledReason`, nothing changes it and it says why on hover
 * and focus; `isDisabled` alone takes it out of the Tab order. While `isPending`, a spinner stands
 * after the stars and nothing changes it. A key it takes is prevented whenever it has the focus,
 * pending and disabled included, so a host with shortcuts of its own (a viewer's digits) skips it.
 * `isReadOnly` shows a rating without the control, as a picture named by its value, small enough
 * for a grid tile at `size='sm'`.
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
