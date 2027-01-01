'use client';

import type { ReactNode } from 'react';
import {
  DisclosurePanel as AriaDisclosurePanel,
  type DisclosurePanelProps as AriaDisclosurePanelProps,
} from 'react-aria-components';

import { disclosureStyles } from './component.js';

const styles = disclosureStyles();

export type DisclosurePanelProps = Omit<
  AriaDisclosurePanelProps,
  'className'
> & {
  /** The content displayed while the section is expanded. */
  children: ReactNode;
};

/**
 * The content of a `Disclosure`.
 */
export const DisclosurePanel = ({
  children,
  ...rest
}: DisclosurePanelProps) => (
  <AriaDisclosurePanel {...rest} className={styles.panel()}>
    <div className={styles.content()}>{children}</div>
  </AriaDisclosurePanel>
);
