'use client';

import { countStyles } from './styles.js';

export type CountProps = {
  /** The formatted number, such as "(3)". */
  text: string;
  /** Additional class names, such as a text size or color. */
  className?: string;
};

/**
 * The number of items after a label or heading, with digits of equal width.
 */
export const Count = ({ text, className }: CountProps) => (
  <span className={countStyles({ className })}> {text}</span>
);
