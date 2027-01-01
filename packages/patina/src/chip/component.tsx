'use client';

import type { StatusTone } from '../internal/statustone.js';
import { chipLabelStyles, chipStyles } from './styles.js';

export type ChipProps = {
  /** The text of the label. */
  children: string;
  /** The meaning, which determines the color. Defaults to `neutral`. */
  tone?: StatusTone;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * A small label for the status or category of an item. It is not interactive. Text that does not
 * fit is truncated.
 */
export const Chip = ({ children, tone, className }: ChipProps) => (
  <span className={chipStyles({ tone, className })}>
    <span className={chipLabelStyles()}>{children}</span>
  </span>
);
