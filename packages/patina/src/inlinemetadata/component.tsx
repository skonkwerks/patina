'use client';

import type { ReactNode } from 'react';

import { InlineSeparator } from '../inlineseparator/index.js';
import { inlineMetadataStyles } from './styles.js';

/**
 * A value of an `InlineMetadata`.
 */
export type InlineMetadataItem = Readonly<{
  /** A unique identifier. */
  id: string;
  /** The text or element to display. */
  value: ReactNode;
}>;

export type InlineMetadataProps = {
  /** The values, in display order. */
  items: readonly InlineMetadataItem[];
  /** The text size. Defaults to `sm`. */
  size?: 'sm' | 'md';
  /** Whether the values are displayed in the muted text color. Defaults to `true`. */
  isMuted?: boolean;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * A single line of values separated by vertical lines, for secondary information about an item.
 * Values that do not fit are truncated.
 */
export const InlineMetadata = ({
  items,
  size = 'sm',
  isMuted = true,
  className,
}: InlineMetadataProps) => {
  const styles = inlineMetadataStyles({ size, isMuted });
  return (
    // `role='list'` keeps list semantics in Safari, which drops them from a list styled without bullets.
    <ul role='list' className={styles.root({ className })}>
      {items.map(({ id, value }, index) => (
        <li key={id} className={styles.item()}>
          {index > 0 && <InlineSeparator />}
          <span className={styles.value()}>{value}</span>
        </li>
      ))}
    </ul>
  );
};
