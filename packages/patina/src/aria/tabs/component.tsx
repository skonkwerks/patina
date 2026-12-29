import {
  Tabs as AriaTabs,
  type TabsProps as AriaTabsProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

export const tabsStyles = tv({ base: 'flex min-w-0 flex-col gap-4' });

/** React Aria's props, with `className` for layout only. */
export type TabsProps = Omit<AriaTabsProps, 'className'> & {
  /** Layout only: the tabs' place and size in their parent. */
  className?: string;
};

/**
 * Panels of which one shows at a time, chosen from a row of tabs: a `TabList` of `Tab`s, and a
 * `TabPanel` for each, matched by `id`. For views of one thing a reader goes between; places with
 * addresses of their own are links.
 */
export const Tabs = ({ className, ...props }: TabsProps) => (
  <AriaTabs {...props} className={tabsStyles({ className })} />
);
