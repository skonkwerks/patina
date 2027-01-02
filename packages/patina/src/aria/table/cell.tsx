'use client';

import { use } from 'react';
import {
  Cell as AriaCell,
  type CellProps as AriaCellProps,
  useTableOptions,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';
import { type Align, align } from './align.js';
import { TableLookContext } from './context.js';

export const tableCellStyles = tv({
  extend: focusRing,
  base: 'px-4 align-middle outline-offset-[-2px]',
  variants: {
    align,
    allowsWrapping: { false: 'truncate' },
    isCompact: { false: 'py-3', true: 'py-1.5' },
    // The fill of a striped row. A row the person hovers shows its own fill instead, as a selected
    // row does, whose cells are never given this one.
    isInStripedColumn: {
      true: 'bg-surface-hover/50 [tr[data-hovered]>&]:bg-transparent',
    },
  },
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
export const Cell = ({ align, allowsWrapping, ...rest }: CellProps) => {
  const look = use(TableLookContext);
  const { selectionBehavior } = useTableOptions();
  // The selection column is the first where there is one, and is not counted.
  const firstColumn = selectionBehavior === 'toggle' ? 1 : 0;
  return (
    <AriaCell
      {...rest}
      className={(renderProps) =>
        tableCellStyles({
          ...renderProps,
          align,
          allowsWrapping: allowsWrapping ?? look.allowsWrapping,
          isCompact: look.isCompact,
          isInStripedColumn:
            look.hasStripedColumns &&
            !renderProps.isSelected &&
            ((renderProps.columnIndex ?? 0) - firstColumn) % 2 === 1,
        })
      }
    />
  );
};
