import {
  TabList as AriaTabList,
  type TabListProps as AriaTabListProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

export const tabListStyles = tv({
  base: 'border-canvas-border flex gap-2 border-b',
});

export type TabListProps<T extends object> = Omit<
  AriaTabListProps<T>,
  'className'
> & {
  /** Layout only: the list's place over its panels. */
  className?: string;
};

/** The row of `Tab`s over the panels, with a line under it. Its `aria-label` says what they choose. */
export const TabList = <T extends object>({
  className,
  ...props
}: TabListProps<T>) => (
  <AriaTabList {...props} className={tabListStyles({ className })} />
);
