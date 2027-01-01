'use client';

import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { type ReactNode, useEffectEvent, useLayoutEffect, useRef } from 'react';

import { IconButton } from '../../aria/iconbutton/index.js';
import Frame from './frame.js';
import { useKeptFocus } from './keptfocus.js';
import { useCarouselKeyboard } from './keyboard.js';
import Position from './position.js';
import { indicatorKind } from './rules.js';
import type { CarouselItem, CarouselState } from './state.js';
import { carouselStyles } from './styles.js';
import type {
  CarouselIndicator,
  CarouselShape,
  CarouselSlideState,
} from './types.js';

/** The accessible name of a carousel: the `id` of a visible label, or the name itself. */
export type CarouselName =
  | {
      /** The accessible name, such as "Photos of the house". Required without `aria-labelledby`. */
      'aria-label': string;
      'aria-labelledby'?: undefined;
    }
  | {
      'aria-label'?: undefined;
      /**
       * The `id` of the visible label, such as the heading of the section. Required without
       * `aria-label`.
       */
      'aria-labelledby': string;
    };

/** The properties of a `Carousel` without its name. */
export type CarouselBaseProps<T extends CarouselItem> = {
  /** The slides and the current position, from `useCarouselState`. */
  state: CarouselState<T>;
  /** The role description of the carousel, such as "carousel". */
  'aria-roledescription': string;
  /**
   * The role: `region` for a landmark, or `group` inside a named container, such as a dialog, or
   * when a page contains many carousels. Defaults to `region`.
   */
  role?: 'region' | 'group';
  /**
   * Renders a slide, which fills the frame. Only the current slide and its two neighbors are
   * rendered.
   */
  renderSlide: (item: T, slide: CarouselSlideState) => ReactNode;
  /** The role description of a slide, such as "slide". */
  slideRoleDescription: string;
  /** Returns the accessible name of a slide. Defaults to the text of `positionText`. */
  slideLabel?: (item: T) => string;
  /**
   * Returns the position as text, such as "3 of 12", from the one-based position and the number of
   * slides.
   */
  positionText: (position: number, count: number) => string;
  /** The accessible name of the previous button. */
  previousLabel: string;
  /** The accessible name of the next button. */
  nextLabel: string;
  /** The explanation displayed when the previous button is disabled on the first slide. */
  previousDisabledReason: string;
  /** The explanation displayed when the next button is disabled on the last slide. */
  nextDisabledReason: string;
  /**
   * Whether a horizontal drag or swipe changes the slide. Set it to `false` for slides with their
   * own drag interaction, such as a video player. Defaults to `true`.
   */
  allowsDragging?: boolean;
  /**
   * The aspect ratio of the frame. The frame is the largest box with this ratio that fits the
   * carousel. Without it, the frame fills the carousel.
   */
  shape?: CarouselShape;
  /**
   * Displays dots for up to nine slides, or a slider with thumbnails for more. Without it, only the
   * position text is displayed.
   */
  indicator?: CarouselIndicator<T>;
  /**
   * Additional class names for the size and layout. The height is 20rem unless set, such as with
   * `h-96`.
   */
  className?: string;
};

/**
 * Prevents slide changes by the user while an operation on the current slide is in progress.
 * `turnTo` still changes the slide.
 */
export type CarouselPending =
  | { isPending?: false; pendingText?: string }
  | {
      /**
       * Whether user interaction is suspended, such as while the current slide is being deleted.
       * Defaults to `false`.
       */
      isPending: boolean;
      /** The explanation displayed on the disabled buttons. Required with `isPending`. */
      pendingText: string;
    };

export type CarouselProps<T extends CarouselItem> = CarouselBaseProps<T> &
  CarouselName &
  CarouselPending;

/**
 * Displays one slide at a time, with previous and next buttons, a position and an optional
 * indicator. The user changes the slide with the buttons, the left and right arrow keys, or a
 * drag. It does not advance automatically and does not wrap around. When the set changes, the
 * current slide is retained by its `id`. When the focused element is removed, focus moves to the
 * carousel.
 */
export const Carousel = <T extends CarouselItem>({
  state,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-roledescription': roleDescription,
  role = 'region',
  renderSlide,
  slideRoleDescription,
  slideLabel,
  positionText,
  previousLabel,
  nextLabel,
  previousDisabledReason,
  nextDisabledReason,
  allowsDragging = true,
  shape,
  indicator,
  className,
  isPending = false,
  pendingText,
}: CarouselProps<T>) => {
  const region = useRef<HTMLDivElement>(null);
  const { keepFocus, focusProps } = useKeptFocus(region);
  const { items, index, current } = state;
  const count = items.length;
  const kind = indicator === undefined ? 'none' : indicatorKind(count);
  const isEmpty = count === 0;
  const keyboard = useCarouselKeyboard(state, { isPending });
  const styles = carouselStyles();

  // After a change that can take away what holds the focus: the slide shown, the scrubber, or
  // Previous and Next as the set empties. The frame says when the slide's controls it draws go.
  const onFocusAtRisk = useEffectEvent(keepFocus);
  useLayoutEffect(() => {
    onFocusAtRisk();
  }, [current?.id, isEmpty, kind]);

  // A drag or the scrubber let go while the carousel holds still turns nothing: the frame springs
  // back, and the scrubber's thumb returns to the slide shown.
  const turnTo = (next: number) => {
    const item = items[next];
    if (item !== undefined && !isPending) {
      state.turnTo(item.id);
    }
  };

  return (
    <div
      ref={region}
      role={role}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-roledescription={roleDescription}
      // Not a Tab stop: it takes the focus when what held it goes away, or from a press on the frame.
      tabIndex={-1}
      className={styles.root({ className })}
      {...focusProps}
      {...keyboard}
    >
      <div className={styles.row()}>
        <IconButton
          aria-label={previousLabel}
          isDisabled={isEmpty}
          disabledReason={
            isEmpty
              ? undefined
              : isPending
                ? pendingText
                : index === 0
                  ? previousDisabledReason
                  : undefined
          }
          // Held still by `isPending` alone, whatever its words: an empty reason is no reason to
          // a button, so it would not be disabled by it.
          onPress={() => {
            if (!isPending) {
              state.turnBy(-1);
            }
          }}
        >
          <IconChevronLeft aria-hidden className={styles.buttonIcon()} />
        </IconButton>
        <Frame
          items={items}
          index={index}
          renderSlide={renderSlide}
          slideLabel={(item, position) =>
            slideLabel?.(item) ?? positionText(position, count)
          }
          slideRoleDescription={slideRoleDescription}
          allowsDragging={allowsDragging && !isPending}
          shape={shape}
          onTurn={turnTo}
          onControlsGone={keepFocus}
        />
        <IconButton
          aria-label={nextLabel}
          isDisabled={isEmpty}
          disabledReason={
            isEmpty
              ? undefined
              : isPending
                ? pendingText
                : index === count - 1
                  ? nextDisabledReason
                  : undefined
          }
          onPress={() => {
            if (!isPending) {
              state.turnBy(1);
            }
          }}
        >
          <IconChevronRight aria-hidden className={styles.buttonIcon()} />
        </IconButton>
      </div>
      <Position
        items={items}
        index={index}
        kind={kind}
        positionText={positionText}
        indicator={indicator}
        onTurn={turnTo}
        isPending={isPending}
        pendingText={pendingText}
      />
    </div>
  );
};
