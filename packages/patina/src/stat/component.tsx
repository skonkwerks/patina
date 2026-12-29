import { type ReactNode, use } from 'react';
import { useLocale } from 'react-aria-components';

import type { Layer } from '../internal/layer.js';
import { useMessages } from '../internal/messages.js';
import { StatGroupContext, type StatGroupValue } from './context.js';
import { statGroupStyles, statStyles } from './styles.js';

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

export type StatProps = {
  /** What the number is, such as "Orders". */
  label: ReactNode;
  /**
   * The value: a number, which it writes in the locale's format (1,234), or the value formatted by
   * the caller, such as a currency, a percentage or a duration. `null` is a value that does not
   * exist, such as the next delivery when none is due: shown as a dash and read as `emptyText`. Not
   * for a value still being read or one whose read failed, which the page shows as its loading or
   * failure state. `0` is a value, shown as 0. A value keeps its size: write a large number
   * compactly (`Intl.NumberFormat` with `notation: 'compact'`: $1.2M) where room is short.
   */
  value: ReactNode;
  /** A line under the value, such as its unit or what it covers: "in the last 7 days". */
  description?: ReactNode;
  /**
   * The value's size, relative to its layout: `md` (the default) is a list's text size and a grid's
   * or a lone stat's large figure; `sm` and `lg` a step smaller and larger.
   */
  size?: 'sm' | 'md' | 'lg';
  /**
   * Whether the value is drawn muted. By default a zero or a missing value is, so the eye goes to
   * what is there; give it for a value passed formatted, such as "0 days".
   */
  isMuted?: boolean;
  /** What assistive technology reads for a missing value: `Messages`' `stat.emptyText` ("No data") unless given. */
  emptyText?: string;
};

/**
 * One stat: a label (`dt`), its value (`dd`) and an optional description (`dd`). Inside a
 * `StatGroup`, which gives it its layout and its layer; on its own, a plain stat on the surface in a
 * description list of its own. A missing value is a dash, hidden from assistive technology, which
 * reads `emptyText` in its place.
 */
export const Stat = ({
  label,
  value,
  description,
  size,
  isMuted,
  emptyText,
}: StatProps) => {
  const group = use(StatGroupContext);
  const { layout, layer } = group ?? { layout: 'plain', layer: 'surface' };
  const words = useMessages().stat;
  const numbers = new Intl.NumberFormat(useLocale().locale);
  const isEmpty = value === null || value === undefined;
  const styles = statStyles({
    layout,
    layer,
    size,
    isMuted: isMuted ?? (isEmpty || value === 0),
  });
  const stat = (
    <div className={styles.root()}>
      <dt className={styles.label()}>{label}</dt>
      <dd className={styles.value()}>
        {isEmpty ? (
          <>
            <span aria-hidden>–</span>
            <span className='sr-only'>{emptyText ?? words.emptyText}</span>
          </>
        ) : typeof value === 'number' ? (
          numbers.format(value)
        ) : (
          value
        )}
      </dd>
      {description !== undefined && description !== null && (
        <dd className={styles.description()}>{description}</dd>
      )}
    </div>
  );
  return group === null ? <dl>{stat}</dl> : stat;
};
