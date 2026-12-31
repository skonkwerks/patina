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
  /**
   * `md` (the default), or `sm`: less space in and between the tabs, for a row of icons in a narrow
   * column.
   */
  size?: 'sm' | 'md';
  /** Layout only: the list's place over its panels. */
  className?: string;
};

/** The row of `Tab`s over the panels, with a line under it. Its `aria-label` says what they choose. */
export const TabList = <T extends object>({
  size = 'md',
  className,
  ...props
}: TabListProps<T>) => (
  <TabSizeContext value={size}>
    <AriaTabList {...props} className={tabListStyles({ size, className })} />
  </TabSizeContext>
);
