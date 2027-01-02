'use client';

import type { ReactNode } from 'react';

import { HEADING_TAGS, type HeadingLevel } from '../internal/heading.js';
import { cardStyles } from './styles.js';

/** Whether React draws anything for the node: a condition that is false leaves its part out. */
const isDrawn = (node: ReactNode) =>
  node !== undefined &&
  node !== null &&
  typeof node !== 'boolean' &&
  node !== '';

export type CardProps = {
  /** The heading text. */
  title?: string;
  /** The level of the heading element, from 1 to 4. Defaults to 2. */
  level?: HeadingLevel;
  /** The text under the title. */
  description?: string;
  /** Status badges after the title, such as `Chip`. Displayed only with a `title`. */
  badges?: ReactNode;
  /** The actions of the card, at the end of the title row, such as an `ActionMenu`. */
  actions?: ReactNode;
  /** An image or other content above the title, displayed to the edges of the card. */
  media?: ReactNode;
  /** The content of the card. */
  children?: ReactNode;
  /** Content at the bottom of the card under a dividing line, such as buttons. */
  footer?: ReactNode;
  /** Additional class names for the size and layout, such as `max-w-sm`. */
  className?: string;
};

/**
 * A bordered container for related content, with an optional title, description, image, actions and
 * footer. The card itself is not interactive.
 */
export const Card = ({
  title,
  level = 2,
  description,
  badges,
  actions,
  media,
  children,
  footer,
  className,
}: CardProps) => {
  const Heading = HEADING_TAGS[level];
  const styles = cardStyles();
  const hasHeader = Boolean(title) || Boolean(description) || isDrawn(actions);
  const hasContent = isDrawn(children);
  return (
    <div className={styles.root({ className })}>
      {media && <div className={styles.media()}>{media}</div>}
      {(hasHeader || hasContent) && (
        <div className={styles.body()}>
          {hasHeader && (
            <div className={styles.header()}>
              <div className={styles.text()}>
                {title && (
                  <div className={styles.titleRow()}>
                    <Heading className={styles.title()}>{title}</Heading>
                    {badges}
                  </div>
                )}
                {description && (
                  <p className={styles.description()}>{description}</p>
                )}
              </div>
              {actions && <div className={styles.actions()}>{actions}</div>}
            </div>
          )}
          {hasContent && <div className='min-w-0'>{children}</div>}
        </div>
      )}
      {footer && <div className={styles.footer()}>{footer}</div>}
    </div>
  );
};
