'use client';

import { IconAlertCircle, IconAlertTriangle } from '@tabler/icons-react';
import { type ReactNode, use } from 'react';
import {
  Link as AriaLink,
  type LinkProps,
  useLocale,
} from 'react-aria-components';

import { NavigationTreeLink } from '../../aria/navigationtree/index.js';
import { Count } from '../../count/index.js';
import {
  SidebarPlacementContext,
  SidebarRouteContext,
} from '../../internal/sidebarplacement.js';
import type { StatusTone } from '../../internal/statustone.js';
import { Spinner } from '../../spinner/index.js';
import { useSidebar } from './context.js';
import {
  sidebarItemStyles,
  sidebarTabsStyles,
  sidebarTabStyles,
} from './styles.js';

/**
 * A status indicator on a `SidebarItem`.
 */
export type SidebarItemAlert = Readonly<{
  /** The color of the indicator. */
  tone: Extract<StatusTone, 'warning' | 'error'>;
  /**
   * The description of the status for assistive technology and the tooltip, such as "Needs
   * attention".
   */
  label: string;
}>;

export type SidebarItemProps = {
  /** The path of the page. It also identifies the item. */
  href: NonNullable<LinkProps['href']>;
  /** An icon. Set `aria-hidden` on it. */
  icon: ReactNode;
  /** The name of the page. */
  label: string;
  /** The number of items on the page as text, such as "(3)". */
  count?: string;
  /** A status indicator after the label. */
  alert?: SidebarItemAlert;
  /**
   * Whether the current page is below this item in the hierarchy. The item is styled as current and
   * exposed as `aria-current="location"`. Defaults to `false`.
   */
  isCurrentSection?: boolean;
  /**
   * Whether the item is displayed in the tab bar of the phone layout. Use it for up to four items.
   * Defaults to `false`.
   */
  isTab?: boolean;
  /** A shorter label for the tab bar. Defaults to the value of `label`. */
  tabLabel?: string;
} & (
  | { isPending?: false; pendingText?: undefined }
  | {
      /**
       * Whether a process related to the page is active. Displays a progress indicator after the
       * label.
       */
      isPending: boolean;
      /**
       * The description of the process for assistive technology and the tooltip. Required with
       * `isPending`.
       */
      pendingText: string;
    }
);

const ALERT_ICONS = { warning: IconAlertTriangle, error: IconAlertCircle };

/**
 * A link to a page in a `SidebarGroup`. While the sidebar is collapsed, the label is displayed in
 * a tooltip.
 */
export const SidebarItem = ({
  href,
  icon,
  label,
  count,
  alert,
  isCurrentSection = false,
  isTab = false,
  tabLabel,
  isPending = false,
  pendingText,
}: SidebarItemProps) => {
  const { isCollapsed } = useSidebar();
  const placement = use(SidebarPlacementContext);
  const route = use(SidebarRouteContext);
  const { locale } = useLocale();
  const styles = sidebarItemStyles({ isCollapsed, alertTone: alert?.tone });
  // The link's name, its typeahead text and the rail's tooltip: the name and everything after it,
  // in words, listed as the locale lists them ("Jobs, Working" in English). A tab's name starts
  // with the words it shows.
  const nameOf = (first: string) =>
    new Intl.ListFormat(locale, { type: 'unit', style: 'short' }).format(
      [first, isPending ? pendingText : undefined, alert?.label].filter(
        (part) => part !== undefined,
      ),
    );
  const name = nameOf(count === undefined ? label : `${label} ${count}`);
  const AlertIcon = alert === undefined ? null : ALERT_ICONS[alert.tone];
  if (placement?.kind === 'tabs') {
    if (!isTab) {
      return null;
    }
    // A tab is current on its destination and on every page below it, as a section is.
    const isPage = route === href;
    const isBelow =
      !isPage && href !== '/' && route?.startsWith(`${href}/`) === true;
    const tabs = sidebarTabsStyles();
    return (
      <li className={tabs.item()}>
        <AriaLink
          href={href}
          aria-current={
            isPage
              ? 'page'
              : isBelow || isCurrentSection
                ? 'location'
                : undefined
          }
          className={({ isFocusVisible }) =>
            sidebarTabStyles({
              isFocusVisible,
              isCurrent: isPage || isBelow || isCurrentSection,
            })
          }
        >
          <span className={tabs.icon()}>
            {icon}
            {alert !== undefined && (
              <span aria-hidden className={styles.alertDot()} />
            )}
          </span>
          <span aria-hidden className={tabs.label()}>
            {tabLabel ?? label}
          </span>
          <span className='sr-only'>
            {nameOf(
              count === undefined
                ? (tabLabel ?? label)
                : `${tabLabel ?? label} ${count}`,
            )}
          </span>
        </AriaLink>
      </li>
    );
  }
  return (
    <NavigationTreeLink
      id={href}
      href={href}
      textValue={name}
      tooltip={isCollapsed ? name : undefined}
      isCurrentSection={isCurrentSection}
    >
      <span className={styles.iconFrame()}>
        {icon}
        {alert !== undefined && isCollapsed && (
          <span aria-hidden className={styles.alertDot()} />
        )}
      </span>
      {/* What is seen: the name and the marks after it. The link's name is the words below. */}
      <span aria-hidden className={styles.text()}>
        {label}
        {count !== undefined && (
          <Count text={count} className={styles.count()} />
        )}
        {isPending && <Spinner size='sm' className={styles.spinner()} />}
        {AlertIcon !== null && <AlertIcon className={styles.alertIcon()} />}
      </span>
      <span className='sr-only'>{name}</span>
    </NavigationTreeLink>
  );
};
