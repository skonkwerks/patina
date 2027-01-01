'use client';

import type { ReactNode } from 'react';

import { propertyListStyles } from './styles.js';

/**
 * A property of a `PropertyList`.
 */
export type PropertyListItem = Readonly<{
  /** A unique identifier. */
  id: string;
  /** The name of the property. */
  label: string;
  /** The value. `emptyValue` is displayed when it is empty. */
  value?: ReactNode;
}>;

export type PropertyListProps = {
  /** The properties, in display order. */
  items: readonly PropertyListItem[];
  /** The text displayed for a property without a value, such as "None". */
  emptyValue: string;
  /**
   * The position of the labels: `horizontal` places them beside the values, and `stacked` above the
   * values. Defaults to `horizontal`.
   */
  layout?: 'horizontal' | 'stacked';
  /** Additional class names for layout, such as a width. */
  className?: string;
};

/**
 * Displays the properties of an item as a description list.
 */
export const PropertyList = ({
  items,
  emptyValue,
  layout,
  className,
}: PropertyListProps) => {
  const styles = propertyListStyles({ layout });
  return (
    <dl className={styles.root({ className })}>
      {items.map((item) => (
        <div key={item.id} className={styles.row()}>
          <dt className={styles.label()}>{item.label}</dt>
          <dd className={styles.value()}>
            {item.value === undefined ||
            item.value === null ||
            item.value === '' ? (
              <span className={styles.empty()}>{emptyValue}</span>
            ) : (
              item.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
};
