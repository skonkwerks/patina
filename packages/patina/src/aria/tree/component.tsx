'use client';

import {
  Tree as AriaTree,
  type TreeProps as AriaTreeProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';
import { lookOf } from '../../internal/looks.js';

/**
 * The tree's frame on a surface. It carries the shared focus ring for when it holds the focus
 * itself, which it does only while it is empty; otherwise the focus is on a row.
 */
export const treeStyles = tv({
  extend: focusRing,
  base: 'bg-surface border-surface-border flex flex-col overflow-auto rounded-lg border p-1 -outline-offset-1',
});

export type TreeProps<T extends object> = Omit<
  AriaTreeProps<T>,
  'className'
> & {
  /** The accessible name. */
  'aria-label': string;
  /**
   * Additional class names for layout, such as a height. The tree scrolls when its items do not
   * fit.
   */
  className?: string;
};

/**
 * A list of nested items that can be expanded and collapsed.
 */
export const Tree = <T extends object>({
  className,
  ...props
}: TreeProps<T>) => (
  <AriaTree
    {...props}
    className={(renderProps) =>
      treeStyles({ ...lookOf(renderProps), className })
    }
  />
);
