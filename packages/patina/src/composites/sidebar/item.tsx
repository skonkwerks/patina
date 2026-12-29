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

/** An alert on an item: something of the destination needs the person (`warning`) or has failed (`error`). */
export type SidebarItemAlert = Readonly<{
  tone: Extract<StatusTone, 'warning' | 'error'>;
  /** What the alert says, for assistive technology and the rail's tooltip, such as "Needs attention". */
  label: string;
}>;

export type SidebarItemProps = {
  /**
   * Where the item leads; also what identifies it in the tree. Typed as React Aria's link address,
   * so an app that types its routes for React Aria's router has the item's address checked too.
   */
  href: NonNullable<LinkProps['href']>;
  /** The icon before the name, such as a Tabler icon with `aria-hidden`; the item sizes it. */
  icon: ReactNode;
  /** The destination's name. */
  label: string;
  /** How many of its things there are, formatted by the caller, such as "(3)". */
  count?: string;
  /** An alert mark after the name, in its tone, with its words for assistive technology. */
  alert?: SidebarItemAlert;
  /**
   * The current page is below this destination (an item's own page): the item is marked as the
   * current one, and announced as the current location rather than the current page.
   */
  isCurrentSection?: boolean;
  /**
   * In an `AppShell` on a phone, also a tab in the bar at the bottom of the screen, for one of the
   * app's main places; up to four, which the shell's Menu tab follows. Every item stays in the
   * menu.
   */
  isTab?: boolean;
  /**
   * The tab's short name, when `label` is too long for a tab, such as "Components" for "All
   * components"; `label` unless given. It is the tab's name for assistive technology too, so what
   * the tab shows is what a voice command says.
   */
  tabLabel?: string;
} & (
  | { isPending?: false; pendingText?: undefined }
  | {
      /** Something of the destination is at work: a spinner after the name. */
      isPending: boolean;
      /** What is at work, for assistive technology and the rail's tooltip, such as "Working". */
      pendingText: string;
    }
);

const ALERT_ICONS = { warning: IconAlertTriangle, error: IconAlertCircle };

/**
 * One destination in a `SidebarGroup`, laid out the same in every app: its icon, its name, then,
 * each only when given and always in this order, its count, its spinner and its alert mark. The
 * current page is marked by the tree (`aria-current='page'`), a current section by
 * `isCurrentSection` (`aria-current='location'`). On the rail the name and what follows it are
 * visually hidden but stay the link's name, which shows as its tooltip on hover and keyboard
 * focus; an alert is then a dot on the icon's corner. In a phone's tab bar an item marked `isTab`
 * is a tab: its icon over its short name (`tabLabel`), the current one when the page is its
 * destination or below it; the others are not shown there.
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
