'use client';

import { IconChevronRight } from '@tabler/icons-react';
import { Button, Heading } from 'react-aria-components';

import { focusRing } from '../../internal/focus.js';
import { disclosureStyles } from './component.js';

const styles = disclosureStyles();

export type DisclosureHeaderProps = {
  /** The text of the heading. */
  children: string;
  /** The level of the heading element. Defaults to 2. */
  level?: 2 | 3 | 4 | 5 | 6;
};

/**
 * The heading of a `Disclosure`, which expands and collapses it.
 */
export const DisclosureHeader = ({
  children,
  level = 2,
}: DisclosureHeaderProps) => (
  <Heading level={level} className={styles.heading()}>
    <Button
      slot='trigger'
      className={(renderProps) =>
        styles.trigger({
          isDisabled: renderProps.isDisabled,
          className: focusRing(renderProps),
        })
      }
    >
      <IconChevronRight aria-hidden className={styles.chevron()} />
      <span className={styles.title()}>{children}</span>
    </Button>
  </Heading>
);
