'use client';

import { use } from 'react';
import {
  Cell as AriaCell,
  type CellProps as AriaCellProps,
  composeRenderProps,
  useTableOptions,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';
import { lookOf } from '../../internal/looks.js';
import { type Align, align } from './align.js';
import { TableLookContext } from './context.js';
import { stickyPlace } from './sticky.js';
import { TreeCell } from './treecell.js';

export const tableCellStyles = tv({
  extend: focusRing,
  // Positioned, for a row's selected bar and an editable cell's button.
  base: 'relative px-4 align-middle outline-offset-[-2px]',
  variants: {
    align,
    allowsWrapping: { false: 'truncate' },
    isCompact: { false: 'py-3', true: 'py-1.5' },
    // The fill of a striped row. A row the person hovers shows its own fill instead, as a selected
    // row does, whose cells are never given this one.
    isInStripedColumn: {
      true: 'bg-surface-hover/50 group-data-hovered/row:bg-transparent',
    },
    // A sticky cell is opaque, over the cells scrolled under it: the surface, then its row's fill and
    // its column's, which the row and the striped column give as variables. A negative scroll margin
    // takes back the scroller's padding, so focusing the cell or a control in it, always in view,
    // scrolls nothing.
    stickySide: {
      start:
        'scroll-ms-[calc(-1*var(--patina-sticky-start-width,0px))] **:scroll-ms-[calc(-1*var(--patina-sticky-start-width,0px))]',
      end: 'scroll-me-[calc(-1*var(--patina-sticky-end-width,0px))] **:scroll-me-[calc(-1*var(--patina-sticky-end-width,0px))]',
    },
    // The row gives the color of the line above it, none for the first.
    isVirtualized: {
      true: 'h-full content-center border-t border-(--patina-row-line)',
    },
    // The selected row's bar, which a row that is not virtualized draws on its first cell.
    hasSelectedBar: {
      true: "before:bg-primary before:absolute before:start-0 before:-top-px before:bottom-0 before:w-0.5 before:content-[''] forced-colors:before:bg-[Highlight]",
    },
  },
  compoundVariants: [
    {
      stickySide: ['start', 'end'],
      class:
        'bg-surface sticky z-20 bg-[image:linear-gradient(var(--patina-column-fill,transparent),var(--patina-column-fill,transparent)),linear-gradient(var(--patina-row-fill,transparent),var(--patina-row-fill,transparent))] [--patina-column-fill:transparent]',
    },
    {
      stickySide: ['start', 'end'],
      isInStripedColumn: true,
      class:
        '[--patina-column-fill:color-mix(in_oklab,--theme(--color-surface-hover)_50%,transparent)] group-data-hovered/row:bg-surface group-data-hovered/row:[--patina-column-fill:transparent]',
    },
  ],
  defaultVariants: {
    align: 'start',
    allowsWrapping: false,
    isCompact: false,
  },
});

export type CellProps = Omit<AriaCellProps, 'className'> & {
  /** The alignment of the content. Use `end` for numbers. Defaults to `start`. */
  align?: Align;
  /** Whether the content wraps. Overrides `allowsWrapping` of the table. */
  allowsWrapping?: boolean;
};

/**
 * A cell of a `Row`. Its text is truncated unless wrapping is enabled.
 */
export const Cell = ({
  align,
  allowsWrapping,
  children,
  style,
  colSpan,
  ...rest
}: CellProps) => {
  const look = use(TableLookContext);
  const wraps = allowsWrapping ?? look.allowsWrapping;
  const { selectionBehavior } = useTableOptions();
  // The selection column is the first where there is one, and is not counted.
  const firstColumn = selectionBehavior === 'toggle' ? 1 : 0;
  const placeOf = (columnIndex: number | null | undefined) =>
    stickyPlace(look.sticky, columnIndex ?? 0, colSpan);
  return (
    <AriaCell
      // React Aria reads the text of a cell, which typing a row's name looks for, from children that are
      // a string; here they are a function.
      textValue={typeof children === 'string' ? children : undefined}
      {...rest}
      colSpan={colSpan}
      style={composeRenderProps(style, (given, { columnIndex }) => ({
        ...given,
        ...placeOf(columnIndex)?.style,
      }))}
      className={(renderProps) => {
        return tableCellStyles({
          ...lookOf(renderProps),
          align,
          allowsWrapping: wraps,
          isCompact: look.isCompact,
          isVirtualized: look.isVirtualized,
          hasSelectedBar:
            look.isVirtualized &&
            renderProps.isSelected &&
            (renderProps.columnIndex ?? 0) === 0,
          isInStripedColumn:
            look.hasStripedColumns &&
            !renderProps.isSelected &&
            ((renderProps.columnIndex ?? 0) - firstColumn) % 2 === 1,
          stickySide: placeOf(renderProps.columnIndex)?.side,
        });
      }}
    >
      {composeRenderProps(
        children,
        (content, { isTreeColumn, hasChildItems, isExpanded, isDisabled }) =>
          isTreeColumn ? (
            <TreeCell
              hasChildItems={hasChildItems}
              isExpanded={isExpanded}
              isDisabled={isDisabled}
              allowsWrapping={wraps}
              isCompact={look.isCompact}
            >
              {content}
            </TreeCell>
          ) : (
            content
          ),
      )}
    </AriaCell>
  );
};
