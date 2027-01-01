'use client';

import type { ReactNode } from 'react';
import {
  TagGroup as AriaTagGroup,
  type TagGroupProps as AriaTagGroupProps,
  TagList,
  type TagListProps,
  Text,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { fieldStyles } from '../../internal/field.js';
import {
  FieldHeader,
  type FieldHeaderProps,
} from '../../internal/fieldheader.js';
import { focusRing } from '../../internal/focus.js';

/**
 * The row of tags, wrapping onto further lines. It carries the shared focus ring for when it holds
 * the focus itself, which it does while it is empty; otherwise the focus is on a tag. The ring
 * stands a little further out than a control's, so it clears the line that says the group is empty.
 */
export const tagListStyles = tv({
  extend: focusRing,
  // No slots here: with slots, tailwind-variants puts the focus ring's `outline-offset-2` after this
  // base, and the wider offset would be dropped.
  base: 'flex min-h-6 flex-wrap items-center gap-1.5 rounded-md outline-offset-4',
});

/** What the group says while it has no tags. */
export const tagListEmptyStyles = tv({
  base: 'text-surface-foreground-muted text-xs',
});

export type TagGroupProps<T extends object> = Omit<
  AriaTagGroupProps,
  'className' | 'children'
> &
  Pick<TagListProps<T>, 'items' | 'dependencies'> &
  FieldHeaderProps & {
    /** The visible label. Set `aria-label` when there is none. */
    label?: string;
    /** The error displayed under the tags. */
    errorMessage?: string;
    /** The text displayed when there are no tags. */
    emptyLabel?: string;
    /** `Tag`s, or a function that renders the tag of an item. */
    children: ReactNode | ((item: T) => ReactNode);
    /** Additional class names for layout, such as margins. */
    className?: string;
  };

/**
 * A group of labels that can be removed, selected or pressed. Set `onRemove` to display remove
 * buttons.
 */
export const TagGroup = <T extends object>({
  label,
  optionalText,
  info,
  description,
  errorMessage,
  emptyLabel,
  items,
  dependencies,
  children,
  className,
  ...rest
}: TagGroupProps<T>) => {
  const parts = fieldStyles();
  return (
    <AriaTagGroup {...rest} className={parts.root({ className })}>
      <FieldHeader
        label={label}
        optionalText={optionalText}
        info={info}
        description={description}
      />
      <TagList
        items={items}
        dependencies={dependencies}
        className={({ isFocusVisible }) => tagListStyles({ isFocusVisible })}
        renderEmptyState={
          emptyLabel === undefined
            ? undefined
            : () => <span className={tagListEmptyStyles()}>{emptyLabel}</span>
        }
      >
        {children}
      </TagList>
      {errorMessage && (
        <Text slot='errorMessage' className={parts.error()}>
          {errorMessage}
        </Text>
      )}
    </AriaTagGroup>
  );
};
