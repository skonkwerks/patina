import type { ComponentProps, ReactNode } from 'react';

import { Sparkline, Stat } from '@skonkwerks/patina';

/** A figure over the trend that led to it, whose last value it is. */
export const Figure = ({
  label,
  value,
  trend,
  trendLabel,
  variant,
}: {
  label: string;
  value: ReactNode;
  trend: readonly number[];
  /** The trend in words, for assistive technology. */
  trendLabel: string;
  variant: ComponentProps<typeof Sparkline>['variant'];
}) => (
  <div className='flex flex-col gap-2'>
    <Stat label={label} value={value} />
    <Sparkline variant={variant} data={trend} aria-label={trendLabel} />
  </div>
);
Figure.displayName = 'Figure';
