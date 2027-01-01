'use client';

import type { ReactNode } from 'react';

import type { Layer } from '../internal/layer.js';
import { StatGroupContext } from './context.js';
import { statGroupStyles } from './styles.js';

export type StatGroupProps = {
  /**
   * The arrangement: `grid` for figures of equal weight in a wrapping row, `list` for rows of a
   * label and its value, `plain` for none. Defaults to `grid`.
   */
  layout?: 'grid' | 'list' | 'plain';
  /** The surface the group is rendered on, which determines its colors. Defaults to `surface`. */
  layer?: Layer;
  /** The `Stat` components. */
  children: ReactNode;
  /** Additional class names for layout, such as a width or margins. */
  className?: string;
};

/**
 * Arranges `Stat` components and provides their surface colors. It renders a description list
 * (`dl`), so assistive technology associates each label with its value.
 */
export const StatGroup = ({
  layout = 'grid',
  layer = 'surface',
  children,
  className,
}: StatGroupProps) => (
  <StatGroupContext value={{ layout, layer }}>
    <dl className={statGroupStyles({ layout, layer, className })}>
      {children}
    </dl>
  </StatGroupContext>
);
