'use client';

import type { ReactNode } from 'react';
import {
  GridListHeader as AriaGridListHeader,
  GridListSection as AriaGridListSection,
  type GridListSectionProps as AriaGridListSectionProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { Count } from '../../count/index.js';

export const gridListSectionStyles = tv({
  slots: {
    root: 'flex flex-col',
    heading: 'flex items-center gap-2',
    count: 'text-surface-foreground-muted',
    header:
      'bg-surface text-surface-foreground-muted border-surface-border sticky top-0 z-10 border-b px-4 py-2 text-xs font-medium',
  },
  variants: {
    layout: {
      // In a list of rows a line stands above every section after the first, as between two rows;
      // the heading's own line stands above the section's first row, which therefore draws none;
      // and only the last row of the last section takes the frame's rounding.
      stack: {
        root: 'border-surface-border [&:not(:last-child)>[role=row]:nth-last-child(1_of_[role=row])]:rounded-b-none [&>[role=row]:nth-child(2)]:border-t-0 [[role=rowgroup]+&]:border-t',
      },
      // In a grid layout the section takes the list's columns, so a column lines up across sections.
      grid: {
        root: 'col-span-full grid grid-cols-subgrid gap-3',
        header: 'col-span-full',
      },
    },
  },
  defaultVariants: { layout: 'stack' },
});

export type GridListSectionProps<T extends object> = Omit<
  AriaGridListSectionProps<T>,
  'className' | 'children'
> & {
  /** The heading, which is also the accessible name. */
  title: string;
  /** The number of items as text, displayed after the title, such as "(3)". */
  count?: string;
  /** `Chip`s displayed after the title. They must not be interactive. */
  tags?: ReactNode;
  /**
   * The arrangement of the items. Use `grid` in a list with `layout="grid"`. Defaults to `stack`.
   */
  layout?: 'stack' | 'grid';
  /** The items of the section. */
  children: ReactNode;
};

/**
 * A group of items of a `GridList` with a heading.
 */
export const GridListSection = <T extends object>({
  title,
  count,
  tags,
  layout,
  children,
  ...rest
}: GridListSectionProps<T>) => {
  const styles = gridListSectionStyles({ layout });
  return (
    <AriaGridListSection {...rest} className={styles.root()}>
      <AriaGridListHeader className={styles.header()}>
        <span className={styles.heading()}>
          <span>
            {title}
            {count !== undefined && (
              <Count text={count} className={styles.count()} />
            )}
          </span>
          {tags}
        </span>
      </AriaGridListHeader>
      {children}
    </AriaGridListSection>
  );
};
