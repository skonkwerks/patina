'use client';

import {
  Tabs as AriaTabs,
  type TabsProps as AriaTabsProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

export const tabsStyles = tv({ base: 'flex min-w-0 flex-col gap-4' });

/** React Aria's props, with `className` for layout only. */
export type TabsProps = Omit<AriaTabsProps, 'className'> & {
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * Several views of which one is displayed at a time.
 */
export const Tabs = ({ className, ...props }: TabsProps) => (
  <AriaTabs {...props} className={tabsStyles({ className })} />
);
