'use client';

import { type ReactNode, use } from 'react';
import { useLocale } from 'react-aria-components';

import { useMessages } from '../internal/messages.js';
import { StatGroupContext } from './context.js';
import { statStyles } from './styles.js';

export type StatProps = {
  /** The name of the value, such as "Orders". */
  label: ReactNode;
  /**
   * The value. A number is formatted in the current locale; pass a formatted string for a currency,
   * a percentage or a duration. `null` indicates that no value exists and is displayed as a dash.
   * Do not use `null` while loading or after an error.
   */
  value: ReactNode;
  /** Text below the value, such as its unit or period. */
  description?: ReactNode;
  /** The size of the value, relative to the layout of the group. Defaults to `md`. */
  size?: 'sm' | 'md' | 'lg';
  /**
   * Whether the value is displayed in the muted text color. Set it for a formatted zero, such as "0
   * days". Defaults to `true` for `0` and `null`, otherwise `false`.
   */
  isMuted?: boolean;
  /**
   * The text announced by assistive technology for a `null` value. Defaults to the `stat.emptyText`
   * message, "No data".
   */
  emptyText?: string;
};

/**
 * Displays a label with its value and an optional description. Inside a `StatGroup` it takes the
 * layout and surface colors of the group; on its own it renders a description list with one entry.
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
