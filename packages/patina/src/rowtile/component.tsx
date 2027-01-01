'use client';

import type { ReactNode } from 'react';

import { rowTileStyles } from './styles.js';

export type RowTileProps = {
  /** The type of content: `picture` fills the tile, and `mark` displays a smaller icon or logo. */
  kind: 'picture' | 'mark';
  /** An image or icon with the class names `h-full w-full`. */
  children: ReactNode;
};

/**
 * A picture or icon with a standard size for the `media` property of `GridListRow`. It is hidden
 * from assistive technology.
 */
export const RowTile = ({ kind, children }: RowTileProps) => (
  <div className={rowTileStyles({ kind })}>{children}</div>
);
