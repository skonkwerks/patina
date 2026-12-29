import type { ReactNode } from 'react';

import type { Layer } from '../internal/layer.js';
import { StatGroupContext, type StatGroupValue } from './context.js';
import { statGroupStyles } from './styles.js';

export type StatGroupProps = {
  /**
   * How the stats are laid out: `grid` (the default), independent figures of equal weight in a row
   * that wraps, each stat as wide as its content needs, so a figure keeps its size and a stat that
   * does not fit goes on to the next line; `list`, rows of a label and its value; `plain`, none of
   * its own.
   */
  layout?: StatGroupValue['layout'];
  /**
   * The layer the stats stand on, whose colors they take: `surface` (the default; a card or a
   * panel), `canvas` (the page's background) or `overlay` (a popover or a dialog).
   */
  layer?: Layer;
  /** The stats: `Stat`s. */
  children: ReactNode;
  /** Layout only, such as a width or a margin. */
  className?: string;
};

/**
 * A group of stats: a description list (`dl`), so each label is read with its value. It lays its
 * stats out (`layout`) and gives them the layer they stand on (`layer`).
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
