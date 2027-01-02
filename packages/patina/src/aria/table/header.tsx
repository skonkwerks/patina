'use client';

import { use } from 'react';
import {
  Collection,
  Column as AriaColumn,
  TableHeader as AriaTableHeader,
  type TableHeaderProps as AriaTableHeaderProps,
  useTableOptions,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { SelectionCheckbox } from '../../internal/selectioncheckbox.js';
import { tableColumnStyles } from './column.js';
import { TableLookContext } from './context.js';
import { SelectionColumnName } from './selectioncolumnname.js';

export const tableHeaderStyles = tv({
  base: 'bg-neutral text-neutral-foreground',
  variants: {
    // A virtualized table's header draws its line over its headings, as a sticky header does.
    isVirtualized: {
      true: "after:border-surface-border relative h-full after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:z-10 after:border-t after:content-[''] **:[[role=row]]:h-full",
      false: 'border-surface-border border-b',
    },
    // Over the rows, their sticky cells and a focused row's ring. The collapsed border scrolls away with the rows, so the
    // header draws its line itself, with a soft shadow under it while rows are scrolled there. Both
    // are `::after`: in Chromium a `::before` here takes a fixed-layout table's width to nothing.
    isSticky: {
      true: "after:border-surface-border sticky top-0 z-40 after:pointer-events-none after:absolute after:inset-x-0 after:top-[calc(100%-1px)] after:h-3 after:border-t after:bg-linear-to-b after:from-[rgb(0_0_0/calc(var(--patina-sticky-header-edge,0)*0.12))] after:to-transparent after:content-[''] dark:after:from-[rgb(0_0_0/calc(var(--patina-sticky-header-edge,0)*0.4))] print:static print:after:hidden",
    },
  },
});

/**
 * The selection column's width: a mark and a cell's padding. React Aria lays it out at this width in
 * a resizable table, which it never resizes; any other table takes it as the heading's CSS.
 */
const SELECTION_COLUMN_WIDTH = 48;

export type TableHeaderProps<T extends object> = Omit<
  AriaTableHeaderProps<T>,
  'className'
>;

/**
 * The header row of a `Table`. With `selectionMode`, it contains the selection column.
 */
export const TableHeader = <T extends object>({
  columns,
  children,
  ...rest
}: TableHeaderProps<T>) => {
  const { selectionMode, selectionBehavior } = useTableOptions();
  const { hasStickyHeader, isVirtualized } = use(TableLookContext);
  return (
    <AriaTableHeader
      {...rest}
      className={tableHeaderStyles({
        isSticky: hasStickyHeader,
        isVirtualized,
      })}
    >
      {selectionBehavior === 'toggle' && (
        <AriaColumn
          focusMode='child'
          allowsArrowNavigation
          width={SELECTION_COLUMN_WIDTH}
          minWidth={SELECTION_COLUMN_WIDTH}
          maxWidth={SELECTION_COLUMN_WIDTH}
          style={{ width: SELECTION_COLUMN_WIDTH }}
          className={(renderProps) =>
            tableColumnStyles({ ...renderProps, isVirtualized }).base()
          }
        >
          {selectionMode === 'multiple' ? (
            <SelectionCheckbox mark='check' fadesWhenDisabled isOnNeutral />
          ) : (
            <SelectionColumnName />
          )}
        </AriaColumn>
      )}
      <Collection items={columns}>{children}</Collection>
    </AriaTableHeader>
  );
};
