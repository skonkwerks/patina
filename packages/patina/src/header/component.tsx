'use client';

import { type ReactNode, use } from 'react';

import { Count } from '../count/index.js';
import {
  HEADING_TAGS,
  type HeadingLevel,
  PAGE_HEADING_ATTRIBUTE,
} from '../internal/heading.js';
import { PhoneLayoutContext } from '../internal/phone.js';
import { headerStyles } from './styles.js';

/**
 * `page` is the heading of a page. `section` is the heading of a section, one size smaller.
 */
export type HeaderVariant = 'page' | 'section';

/**
 * The level of the heading element, from 1 to 4.
 */
export type HeaderLevel = HeadingLevel;

export type HeaderProps = {
  /** The size of the header. Defaults to `page`. */
  variant?: HeaderVariant;
  /**
   * The level of the heading element. Set it for sections nested in a section. Defaults to 1 for
   * `page` and 2 for `section`.
   */
  level?: HeaderLevel;
  /** The heading text. */
  title: string;
  /**
   * The `id` of the heading element, for `aria-labelledby` of another element. The resulting name
   * includes the count.
   */
  titleId?: string;
  /** The number of items as text, such as "(3)". Displayed after the title in muted text. */
  count?: string;
  /** A short description under the title. It is limited to one line and truncated. */
  description?: string;
  /**
   * An image or icon before the title and description, displayed as a square of the same height.
   */
  media?: ReactNode;
  /** An information button after the title, such as `InfoButton`. */
  info?: ReactNode;
  /** Status badges after the information button, such as `Chip`. */
  badges?: ReactNode;
  /** The actions of the page or section, aligned to the end. Place an overflow menu last. */
  actions?: ReactNode;
};

/**
 * The heading of a page or section, with an optional count, description, information button,
 * badges and actions. `Page` renders it for the page heading. Use `variant="section"` for
 * sections. The heading of a page can receive focus from `focusPageHeading` without being in the
 * tab order.
 */
export const Header = ({
  variant = 'page',
  level = variant === 'page' ? 1 : 2,
  title,
  titleId,
  count,
  description,
  media,
  info,
  badges,
  actions,
}: HeaderProps) => {
  const Heading = HEADING_TAGS[level];
  const { isEnabled: hasPhoneLayout } = use(PhoneLayoutContext);
  const styles = headerStyles({
    variant,
    hasMedia: media !== undefined,
    hasPhoneLayout,
  });
  const isPageHeading = variant === 'page';
  return (
    <header className={styles.root()}>
      <div className={styles.row()}>
        <div className={styles.main()}>
          {media !== undefined && (
            <div className={styles.mediaFrame()}>
              <div className={styles.media()}>{media}</div>
            </div>
          )}
          <div className={styles.text()}>
            <div className={styles.titleRow()}>
              <Heading
                id={titleId}
                className={styles.title()}
                tabIndex={isPageHeading ? -1 : undefined}
                {...{ [PAGE_HEADING_ATTRIBUTE]: isPageHeading || undefined }}
              >
                {title}
                {count !== undefined && (
                  <Count text={count} className={styles.count()} />
                )}
              </Heading>
              {info !== undefined && (
                <span className={styles.info()}>{info}</span>
              )}
              {badges !== undefined && (
                <span className={styles.badges()}>{badges}</span>
              )}
            </div>
            {description !== undefined && (
              <p className={styles.description()}>{description}</p>
            )}
          </div>
        </div>
        {actions !== undefined && (
          <div className={styles.actions()}>{actions}</div>
        )}
      </div>
    </header>
  );
};
