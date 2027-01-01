'use client';

import type { ReactNode } from 'react';

import { emptyStateStyles } from './styles.js';

export type EmptyStateProps = {
  /** A short statement, such as "No projects". */
  title: string;
  /** One sentence about what appears here or how to add it. */
  description?: string;
  /** Actions, such as a button that creates the first item. */
  actions?: ReactNode;
};

/**
 * A message for a collection without items. Display it only after the data is loaded successfully.
 * `Table` and `GridList` render it from their `emptyState` property.
 */
export const EmptyState = ({
  title,
  description,
  actions,
}: EmptyStateProps) => {
  const styles = emptyStateStyles();
  return (
    <div className={styles.root()}>
      <p className={styles.title()}>{title}</p>
      {description && <p className={styles.description()}>{description}</p>}
      {actions && <div className={styles.actions()}>{actions}</div>}
    </div>
  );
};
