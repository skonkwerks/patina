'use client';

/**
 * A segment's key: the square of its color that stands beside its name. In forced colors it is the
 * text's color, as the slices are, so it does not seem to match one.
 */
export const SegmentMark = ({
  color,
  className,
}: Readonly<{ color: string; className?: string }>) => (
  <svg aria-hidden width={10} height={10} className={className}>
    <rect
      width={10}
      height={10}
      rx={2}
      fill={color}
      className='forced-colors:fill-[CanvasText]'
    />
  </svg>
);
