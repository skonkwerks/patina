'use client';

import type { ReactNode } from 'react';
import { NavigationTreeSection as AriaNavigationTreeSection } from 'react-aria-components';
import { tv } from 'tailwind-variants';

export const navigationTreeSectionStyles = tv({
  base: 'not-first:border-surface-border not-first:mt-3 not-first:border-t',
});

export type NavigationTreeSectionProps = {
  /** A unique identifier among all sections and links of the tree. */
  id: string;
  /** A `NavigationTreeHeader` followed by `NavigationTreeLink`s. */
  children: ReactNode;
};

/**
 * A group of links in a `NavigationTree`, named by its `NavigationTreeHeader`. Sections are
 * separated by a line.
 */
export const NavigationTreeSection = ({
  id,
  children,
}: NavigationTreeSectionProps) => (
  <AriaNavigationTreeSection id={id} className={navigationTreeSectionStyles()}>
    {children}
  </AriaNavigationTreeSection>
);
