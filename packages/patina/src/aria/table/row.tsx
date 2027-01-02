'use client';

import { use } from 'react';
import {
  Collection,
  Row as AriaRow,
  type RowProps as AriaRowProps,
  useTableOptions,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { itemStateStyles } from '../../internal/itemstate.js';
import { lookOf } from '../../internal/looks.js';
import { SelectionCheckbox } from '../../internal/selectioncheckbox.js';
import { Cell } from './cell.js';
import { TableLookContext } from './context.js';
import { isEvenRow, isFirstRow } from './rowplace.js';

export const tableRowStyles = tv({
  // The shared item states (`internal/itemstate.ts`): the focus ring inside the row, the hover and
  // selected fills, and the disabled look. A selected row's 2px primary bar, so that color is not
  // the only sign, stands at the start of its first cell, not as the row's start border, as a
  // `GridList`'s and a `Tree`'s rows draw it (`rowStateStyles`): a table's borders collapse, and
  // half of a start border would stand outside the columns, so a resizable table, whose columns
  // React Aria sizes to fill its scroller, would come out a pixel wider and scroll.
  extend: itemStateStyles,
  // The line is drawn above each row but the first, and not below each but the last.
  base: 'group/row',
  variants: {
    isStriped: { true: '', false: '' },
    // A virtualized row stands alone in its place, so what depends on the rows beside it is given: the
    // line above it, which its cells draw, and whether it is every other row.
    isVirtualized: {
      true: '[--patina-row-line:--theme(--color-surface-border)] relative h-full',
      false: 'border-surface-border border-t first:border-t-0',
    },
    isFirst: { true: '[--patina-row-line:transparent]' },
    isEven: { true: '', false: '' },
    hasStickyColumns: { true: '[--patina-row-fill:transparent]', false: '' },
  },
  compoundVariants: [
    // A striped table draws every other row on a faint fill, half its hover's, so the rows' lines
    // are easier to follow across. A row the person hovers or has selected shows that instead.
    {
      isStriped: true,
      isVirtualized: false,
      isHovered: false,
      isSelected: false,
      class: 'even:bg-surface-hover/50',
    },
    {
      isStriped: true,
      isEven: true,
      isHovered: false,
      isSelected: false,
      class: 'bg-surface-hover/50',
    },
    {
      isSelected: true,
      isVirtualized: false,
      class:
        '[&>:first-child]:before:bg-primary [&>:first-child]:before:absolute [&>:first-child]:before:inset-y-0 [&>:first-child]:before:start-0 [&>:first-child]:before:w-0.5 forced-colors:[&>:first-child]:before:bg-[Highlight]',
    },
    // The hover comes from React Aria, which a row has only where a press does something, so a
    // row that does nothing never lights up. A compound variant rather than a second `isHovered`:
    // an extending style that defines a boolean variant again loses its boolean type in
    // tailwind-variants 3.3.1.
    { isHovered: true, class: 'cursor-pointer' },
    // Sticky cells stand over the row, and so over its focus ring, which is drawn again over them.
    {
      hasStickyColumns: true,
      isFocusVisible: true,
      class:
        'after:outline-focus-ring relative after:pointer-events-none after:absolute after:inset-0 after:z-30 after:outline-2 after:-outline-offset-2 forced-colors:after:outline-[Highlight]',
    },
    // The row's fill once more, as a variable its sticky cells draw over the surface: they are
    // opaque, so they cover the row's own. The StickyFills story holds the two the same.
    {
      hasStickyColumns: true,
      isStriped: true,
      isVirtualized: false,
      isHovered: false,
      isSelected: false,
      class:
        'even:[--patina-row-fill:color-mix(in_oklab,--theme(--color-surface-hover)_50%,transparent)]',
    },
    {
      hasStickyColumns: true,
      isStriped: true,
      isEven: true,
      isHovered: false,
      isSelected: false,
      class:
        '[--patina-row-fill:color-mix(in_oklab,--theme(--color-surface-hover)_50%,transparent)]',
    },
    {
      hasStickyColumns: true,
      isHovered: true,
      isSelected: false,
      class: '[--patina-row-fill:--theme(--color-surface-hover)]',
    },
    {
      hasStickyColumns: true,
      isHovered: false,
      isSelected: true,
      class:
        '[--patina-row-fill:color-mix(in_oklab,--theme(--color-primary)_10%,transparent)]',
    },
    {
      hasStickyColumns: true,
      isHovered: true,
      isSelected: true,
      class:
        '[--patina-row-fill:color-mix(in_oklab,--theme(--color-primary)_12%,transparent)]',
    },
  ],
  defaultVariants: { isVirtualized: false },
});

// `hasChildItems` is left out: React Aria reads it for the chevron, and not for the keyboard or the
// row's `aria-expanded`. A row whose rows are not loaded yet has a row that says so under it.
export type RowProps<T extends object> = Omit<
  AriaRowProps<T>,
  'className' | 'hasChildItems'
>;

/**
 * A row of a `Table`. With `selectionMode`, it contains a selection control. In a table with
 * `treeColumn`, it can contain further rows after its cells.
 */
export const Row = <T extends object>({
  columns,
  children,
  ...rest
}: RowProps<T>) => {
  const { selectionMode, selectionBehavior } = useTableOptions();
  const { isStriped, isVirtualized, sticky } = use(TableLookContext);
  return (
    <AriaRow
      {...rest}
      className={(renderProps) =>
        tableRowStyles({
          ...lookOf(renderProps),
          isStriped,
          isVirtualized,
          isFirst: isVirtualized && isFirstRow(renderProps),
          isEven: isVirtualized && isStriped && isEvenRow(renderProps),
          hasStickyColumns: sticky.first + sticky.last > 0,
        })
      }
    >
      {selectionBehavior === 'toggle' && (
        <Cell focusMode='child' allowsArrowNavigation>
          <SelectionCheckbox
            mark={selectionMode === 'single' ? 'radio' : 'check'}
          />
        </Cell>
      )}
      <Collection items={columns}>{children}</Collection>
    </AriaRow>
  );
};
