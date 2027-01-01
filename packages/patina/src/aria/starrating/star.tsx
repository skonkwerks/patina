'use client';

import { IconStar, IconStarFilled } from '@tabler/icons-react';
import { mergeProps, useHover, usePress } from 'react-aria';

type StarProps = {
  /** Which star it is, from 1. */
  star: number;
  isFilled: boolean;
  isDisabled: boolean;
  className: string;
  /** The mouse came over the star: the rating previews it. */
  onPreview: (star: number) => void;
  /** The star was pressed. */
  onPress: (star: number) => void;
};

/**
 * A sidecar of `StarRating`, private to the family: one star of the rating's picture. It is not a
 * control of its own, so it is hidden from assistive technology and takes no focus: the rating is
 * the one Tab stop, and a press on a star sets it. React Aria's `usePress` takes the press from
 * the mouse, a finger or a pen alike, and its `useHover` the mouse's hover alone, so a touch never
 * leaves a preview behind.
 */
const C = ({
  star,
  isFilled,
  isDisabled,
  className,
  onPreview,
  onPress,
}: StarProps) => {
  const { hoverProps } = useHover({
    isDisabled,
    onHoverStart: () => onPreview(star),
  });
  const { pressProps } = usePress({
    isDisabled,
    onPress: () => onPress(star),
  });
  const Icon = isFilled ? IconStarFilled : IconStar;
  return (
    // Merged, not spread one over the other: both take the pointer's entering.
    <span
      aria-hidden
      className='inline-flex'
      {...mergeProps(hoverProps, pressProps)}
    >
      <Icon className={className} />
    </span>
  );
};

C.displayName = 'StarRatingStar';
export default C;
