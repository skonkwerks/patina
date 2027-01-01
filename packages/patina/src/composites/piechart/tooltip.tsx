'use client';

import type { RefObject } from 'react';

import { FollowingTooltip } from '../cartesianchart/followingtooltip.js';
import { type Slice, tooltipPlacement } from './geometry.js';
import type { pieChartStyles } from './styles.js';
import { TooltipWords } from './words.js';

type SliceTooltipProps = Omit<
  Parameters<typeof TooltipWords>[0],
  'headerId' | 'close' | 'segment'
> &
  Readonly<{
    slice: Slice;
    /** Where that point is in the plot, which moves with new data or a new size. */
    at: Readonly<{ x: number; y: number }> | undefined;
    /** The point beside the slice. */
    anchorRef: RefObject<HTMLDivElement | null>;
    styles: ReturnType<typeof pieChartStyles>;
  }>;

/** The tooltip beside the slice pointed at. */
export const SliceTooltip = ({
  slice,
  at,
  anchorRef,
  ...words
}: SliceTooltipProps) => (
  <FollowingTooltip
    anchorRef={anchorRef}
    at={at}
    placement={tooltipPlacement(slice)}
    width={words.options?.width ?? 'md'}
    styles={words.styles}
  >
    <TooltipWords {...words} segment={slice.segment} />
  </FollowingTooltip>
);
