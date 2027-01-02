'use client';

import type { ReactNode } from 'react';

export type SkeletonGroupProps = {
  /** The description of the operation for assistive technology, such as "Loading orders". */
  pendingText: string;
  /** The `Skeleton` placeholders, with any layout elements. */
  children: ReactNode;
  /** Additional class names for layout, such as a gap between the placeholders. */
  className?: string;
};

/**
 * Contains the placeholders of content that is loading, and announces `pendingText` once for all of
 * them. Replace it with the content when the data is loaded.
 */
export const SkeletonGroup = ({
  pendingText,
  children,
  className,
}: SkeletonGroupProps) => (
  <div role='status' className={className}>
    <span className='sr-only'>{pendingText}</span>
    {children}
  </div>
);
