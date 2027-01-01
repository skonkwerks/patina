'use client';

import {
  TabList as AriaTabList,
  type TabListProps as AriaTabListProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { TabSizeContext } from './context.js';

export const tabListStyles = tv({
  base: 'border-canvas-border flex border-b',
  variants: { size: { sm: 'gap-1', md: 'gap-2' } },
  defaultVariants: { size: 'md' },
});

export type TabListProps<T extends object> = Omit<
  AriaTabListProps<T>,
  'className'
> & {
  /** The spacing of the tabs. Use `sm` for icons in a narrow area. Defaults to `md`. */
  size?: 'sm' | 'md';
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * The `Tab`s that select the displayed view.
 */
export const TabList = <T extends object>({
  size = 'md',
  className,
  ...props
}: TabListProps<T>) => (
  <TabSizeContext value={size}>
    <AriaTabList {...props} className={tabListStyles({ size, className })} />
  </TabSizeContext>
);
