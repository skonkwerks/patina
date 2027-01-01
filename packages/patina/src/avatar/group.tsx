'use client';

import type { Key, ReactNode } from 'react';

import { AvatarGroupContext, type AvatarSize } from './context.js';
import { AvatarMore } from './more.js';
import type { AvatarRadius } from './outline.js';
import { avatarGroupStyles } from './styles.js';

export type AvatarGroupProps<T extends Readonly<{ id: Key }>> = {
  /** The accessible name of the group, such as "Project members". */
  'aria-label': string;
  /** The data of the avatars. Each item requires an `id`. */
  items: readonly T[];
  /** Renders the `Avatar` of an item. */
  children: (item: T) => ReactNode;
  /**
   * The maximum number of avatars. Remaining items are displayed as a number, such as "+4".
   * Defaults to all items.
   */
  maxVisible?: number;
  /** The size of all avatars. Defaults to `md`. */
  size?: AvatarSize;
  /** The shape of all avatars. Defaults to `full`. */
  radius?: AvatarRadius;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * A row of overlapping avatars.
 */
export const AvatarGroup = <T extends Readonly<{ id: Key }>>({
  'aria-label': label,
  items,
  children,
  maxVisible,
  size = 'md',
  radius = 'full',
  className,
}: AvatarGroupProps<T>) => {
  const shown =
    maxVisible === undefined ? items : items.slice(0, Math.max(0, maxVisible));
  const rest = items.length - shown.length;
  return (
    <div
      role='group'
      aria-label={label}
      className={avatarGroupStyles({ className })}
    >
      {shown.map((item, index) => (
        <AvatarGroupContext key={item.id} value={{ size, radius, index }}>
          {children(item)}
        </AvatarGroupContext>
      ))}
      {rest > 0 && (
        <AvatarGroupContext value={{ size, radius, index: shown.length }}>
          <AvatarMore count={rest} />
        </AvatarGroupContext>
      )}
    </div>
  );
};
