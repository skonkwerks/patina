import type { Key, ReactNode } from 'react';

import { AvatarGroupContext, type AvatarSize } from './context.js';
import { AvatarMore } from './more.js';
import type { AvatarRadius } from './outline.js';
import { avatarGroupStyles } from './styles.js';

export type AvatarGroupProps<T extends Readonly<{ id: Key }>> = {
  /** The group's name, for assistive technology, such as "Project members". */
  'aria-label': string;
  /** The people, or things, in the group, first on top, each with an `id` that stays its own. */
  items: readonly T[];
  /**
   * One item's avatar, such as `(person) => <Avatar name={person.name} src={person.picture} />`.
   */
  children: (item: T) => ReactNode;
  /**
   * The most avatars shown; the rest are counted in one more avatar after them, "+4", named "4
   * more". All are shown unless given.
   */
  maxVisible?: number;
  /** Every avatar's size: 24, 32 or 40 pixels; `md` unless given. */
  size?: AvatarSize;
  /** Every avatar's shape: circles (`full`, the default) or squares with rounded corners (`md`). */
  radius?: AvatarRadius;
  /** Layout only, such as a margin; merged last. */
  className?: string;
};

/**
 * A few people as one row of avatars, each tucked under the one before it so only a crescent of it
 * shows, the first on top. The cut is a mask with a gap, so it shows the page behind on any
 * background and in either reading direction. Every avatar takes the group's size and shape, and
 * draws no dot, which the overlap would cut or cover. With `maxVisible`, the rest are one more
 * avatar, their count. Like React Aria's collections, it takes
 * its `items` and draws each with `children`, keyed by the item's `id`.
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
