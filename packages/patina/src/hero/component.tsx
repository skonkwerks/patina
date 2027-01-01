'use client';

import { type ReactNode, useId } from 'react';

import {
  HEADING_TAGS,
  type HeadingLevel,
  PAGE_HEADING_ATTRIBUTE,
} from '../internal/heading.js';
import { heroStyles } from './styles.js';

export type HeroProps = {
  /** The heading. */
  title: ReactNode;
  /**
   * The level of the heading element. Use `1` when the hero contains the heading of the page.
   * Defaults to 2.
   */
  level?: HeadingLevel;
  /** One or two sentences under the heading. */
  description?: ReactNode;
  /** Links or buttons under the description, such as `LinkButton`s. */
  actions?: ReactNode;
  /** Content after the actions. */
  children?: ReactNode;
  /**
   * A decorative image behind the content, such as an `svg` with the class name `size-full`. It is
   * hidden from assistive technology, behind the text and on narrow screens.
   */
  backdrop?: ReactNode;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * The introduction at the top of a landing page: a heading, a description and links, over an
 * optional decorative image.
 */
export const Hero = ({
  title,
  level = 2,
  description,
  actions,
  children,
  backdrop,
  className,
}: HeroProps) => {
  const titleId = useId();
  const Heading = HEADING_TAGS[level];
  const styles = heroStyles();
  return (
    <section aria-labelledby={titleId} className={styles.root({ className })}>
      {backdrop !== undefined && (
        <div aria-hidden className={styles.backdrop()}>
          {backdrop}
        </div>
      )}
      <div className={styles.content()}>
        <Heading
          id={titleId}
          className={styles.title()}
          tabIndex={level === 1 ? -1 : undefined}
          {...{ [PAGE_HEADING_ATTRIBUTE]: level === 1 || undefined }}
        >
          {title}
        </Heading>
        {description !== undefined && (
          <div className={styles.description()}>{description}</div>
        )}
        {actions !== undefined && (
          <div className={styles.actions()}>{actions}</div>
        )}
        {children}
      </div>
    </section>
  );
};
