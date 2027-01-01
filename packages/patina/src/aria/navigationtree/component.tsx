'use client';

import type { Ref } from 'react';
import {
  NavigationTree as AriaNavigationTree,
  type NavigationTreeProps as AriaNavigationTreeProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

export const navigationTreeStyles = tv({ base: 'flex flex-col outline-0' });

export type NavigationTreeProps<T extends object> = Omit<
  AriaNavigationTreeProps<T>,
  'className'
> & {
  /** Additional class names for layout, such as a width. */
  className?: string;
  /** A ref to the element of the tree. */
  ref?: Ref<HTMLDivElement>;
};

/**
 * A tree of links to the pages of an application. The link whose `href` equals `selectedRoute` is
 * identified as the current page. Place it in a `<nav>` element with an `aria-label`. `Sidebar`
 * includes it.
 */
export const NavigationTree = <T extends object>({
  className,
  ref,
  ...props
}: NavigationTreeProps<T>) => (
  <AriaNavigationTree
    {...props}
    ref={ref}
    className={navigationTreeStyles({ className })}
  />
);
