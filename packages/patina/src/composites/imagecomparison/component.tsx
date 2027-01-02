'use client';

import { IconArrowsHorizontal, IconArrowsVertical } from '@tabler/icons-react';
import { type ReactNode, useState } from 'react';
import {
  Slider,
  SliderThumb,
  SliderTrack,
  useLocale,
} from 'react-aria-components';

import { useMessages } from '../../internal/messages.js';
import {
  imageComparisonDividerStyles,
  imageComparisonStyles,
} from './styles.js';

/** How many steps the divider takes across the pictures: an arrow key moves it by one. */
const STEPS = 100;

const toStep = (position: number) => Math.round(position * STEPS) / STEPS;

const PERCENT: Intl.NumberFormatOptions = { style: 'percent' };

/** The part of the `before` picture that shows, cut at the divider. */
const clipFor = (
  position: number,
  orientation: 'horizontal' | 'vertical',
  direction: 'ltr' | 'rtl',
) => {
  const hidden = `${(1 - position) * 100}%`;
  if (orientation === 'vertical') {
    return `inset(0 0 ${hidden} 0)`;
  }
  return direction === 'rtl'
    ? `inset(0 0 0 ${hidden})`
    : `inset(0 ${hidden} 0 0)`;
};

export type ImageComparisonProps = {
  /** The accessible name of the divider, such as "Harbor, original and edited". */
  'aria-label': string;
  /**
   * The picture at the start: at the left, or at the top when vertical. An `img` with its `alt`, or
   * the image component of a framework, with a width and a height. It is cropped to fill the component.
   */
  before: ReactNode;
  /**
   * The picture at the end, aligned with `before`. Its proportions are those of the component, unless
   * `className` sets a height or an aspect ratio.
   */
  after: ReactNode;
  /**
   * The label on the `before` picture. Defaults to the `imageComparison.beforeText` message. Set an
   * empty string for no label.
   */
  beforeText?: string;
  /**
   * The label on the `after` picture. Defaults to the `imageComparison.afterText` message. Set an
   * empty string for no label.
   */
  afterText?: string;
  /**
   * Whether the pictures are divided from left to right (`horizontal`) or from top to bottom
   * (`vertical`). Defaults to `horizontal`.
   */
  orientation?: 'horizontal' | 'vertical';
  /** The share of the `before` picture that is displayed, from 0 to 1 (controlled). */
  position?: number;
  /**
   * The share of the `before` picture that is initially displayed, from 0 to 1 (uncontrolled).
   * Defaults to `0.5`.
   */
  defaultPosition?: number;
  /** Called with the position while the divider moves. */
  onPositionChange?: (position: number) => void;
  /** Called with the position when the divider has moved. */
  onPositionChangeEnd?: (position: number) => void;
  /** Whether the divider cannot be moved. Defaults to `false`. */
  isDisabled?: boolean;
  /** Additional CSS classes, such as a width or an aspect ratio. */
  className?: string;
};

/**
 * Two pictures of one subject on top of each other, with a divider that users move to display more
 * of one and less of the other.
 */
export const ImageComparison = ({
  'aria-label': ariaLabel,
  before,
  after,
  beforeText,
  afterText,
  orientation = 'horizontal',
  position: controlledPosition,
  defaultPosition = 0.5,
  onPositionChange,
  onPositionChangeEnd,
  isDisabled = false,
  className,
}: ImageComparisonProps) => {
  const messages = useMessages().imageComparison;
  const { direction } = useLocale();
  const [ownPosition, setOwnPosition] = useState(defaultPosition);
  // To the slider's step, as the slider does, so the cut is at the divider.
  const position = toStep(
    Math.min(Math.max(controlledPosition ?? ownPosition, 0), 1),
  );
  // A vertical slider counts from the bottom, and the `before` picture is at the top.
  const turned = (value: number) =>
    orientation === 'vertical' ? toStep(1 - value) : value;
  const styles = imageComparisonStyles({ orientation, isDisabled });
  const beforeLabel = beforeText ?? messages.beforeText;
  const afterLabel = afterText ?? messages.afterText;
  const Icon =
    orientation === 'horizontal' ? IconArrowsHorizontal : IconArrowsVertical;
  return (
    <div className={styles.root({ className })}>
      <div className='relative size-full'>
        <div className={styles.picture({ className: styles.after() })}>
          {after}
        </div>
        {afterLabel !== '' && (
          <span className={styles.label({ className: styles.afterLabel() })}>
            {afterLabel}
          </span>
        )}
      </div>
      <div
        className={styles.before()}
        style={{ clipPath: clipFor(position, orientation, direction) }}
      >
        <div className={styles.picture({ className: 'size-full' })}>
          {before}
        </div>
        {beforeLabel !== '' && (
          <span className={styles.label({ className: styles.beforeLabel() })}>
            {beforeLabel}
          </span>
        )}
      </div>
      <Slider
        aria-label={ariaLabel}
        className='absolute inset-0'
        orientation={orientation}
        minValue={0}
        maxValue={1}
        step={1 / STEPS}
        formatOptions={PERCENT}
        value={turned(position)}
        onChange={(value) => {
          setOwnPosition(turned(value));
          onPositionChange?.(turned(value));
        }}
        onChangeEnd={(value) => onPositionChangeEnd?.(turned(value))}
        isDisabled={isDisabled}
      >
        <SliderTrack className={styles.track()}>
          <SliderThumb
            className={(state) =>
              imageComparisonDividerStyles({
                orientation,
                isDisabled: state.isDisabled,
              }).root()
            }
          >
            {({ isHovered, isDragging, isFocusVisible }) => {
              const divider = imageComparisonDividerStyles({
                orientation,
                isFocusVisible,
                isDisabled,
                isActive: isHovered || isDragging,
              });
              return (
                <>
                  <span className={divider.line()} />
                  <span className={divider.handle()}>
                    <Icon aria-hidden className={divider.icon()} />
                  </span>
                </>
              );
            }}
          </SliderThumb>
        </SliderTrack>
      </Slider>
    </div>
  );
};
