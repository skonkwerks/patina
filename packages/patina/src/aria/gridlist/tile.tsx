'use client';

import type { ReactNode } from 'react';
import {
  GridListItem as AriaGridListItem,
  type GridListItemProps as AriaGridListItemProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { lookOf } from '../../internal/looks.js';
import { gridListTileStateStyles } from './tilestyles.js';

export const gridListTileStyles = tv({
  extend: gridListTileStateStyles,
  base: 'gap-2 p-3 text-sm',
});

export type GridListTileProps = Omit<
  AriaGridListItemProps,
  'children' | 'textValue' | 'className'
> & {
  /** The accessible name of the tile, which is also used for type-ahead. */
  textValue: string;
  /** The content of the tile. */
  children: ReactNode;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * A tile with custom content in a `GridList` with `layout="grid"`.
 */
export const GridListTile = ({
  children,
  className,
  ...rest
}: GridListTileProps) => (
  <AriaGridListItem
    {...rest}
    className={(renderProps) =>
      gridListTileStyles({ ...lookOf(renderProps), className })
    }
  >
    {children}
  </AriaGridListItem>
);
