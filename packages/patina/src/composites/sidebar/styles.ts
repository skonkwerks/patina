import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';

/**
 * The sidebar: a column on the surface layer at the shell's left edge, `w-56` open and `w-14` as
 * the collapsed rail, with its header at the top, its groups in between (scrolling when long), and
 * its footer row at the foot. The footer is a row while open and a column on the rail. In a phone's
 * menu it is the sheet's content: as wide as the sheet and as tall as its items, the sheet
 * scrolling it.
 */
export const sidebarStyles = tv({
  slots: {
    root: 'bg-surface border-surface-border text-surface-foreground flex min-h-0 shrink-0 flex-col overflow-hidden border-e transition-[width] duration-200 motion-reduce:transition-none',
    // Its scrollbar is Patina's (`ScrollBars`), over its end edge, where an open sidebar keeps a
    // gutter; the rail's icons stand clear of it in their own room.
    tree: 'scrollbar-drawn min-h-0 flex-1 overflow-y-auto',
    footer: 'border-surface-border flex shrink-0 items-center border-t py-2',
    footerContent: 'flex min-w-0 items-center',
    toggleIcon: 'size-4',
  },
  variants: {
    isCollapsed: {
      true: {
        root: 'w-14',
        footer: 'flex-col gap-1 px-1',
        footerContent: 'flex-col gap-1',
      },
      false: {
        root: 'w-56',
        tree: 'drawn-scrollbars:pe-3',
        footer: 'justify-between gap-2 px-3',
        footerContent: 'flex-1 gap-2',
      },
    },
    // In the menu the sidebar keeps its own `surface` fill, a rounded panel on the sheet's
    // `overlay`, so its text stands on the layer its tokens are for.
    isInMenu: {
      true: {
        root: 'w-full overflow-visible rounded-xl border-e-0',
        tree: 'overflow-visible',
      },
    },
  },
});

/**
 * The sidebar as a phone's tab bar: one row of tabs as wide as each other, an icon over a short
 * name, the current one in the primary color.
 */
export const sidebarTabsStyles = tv({
  slots: {
    root: 'min-w-0 flex-1',
    // A group, so the Menu button can tell that no link of the bar is the current page.
    list: 'group/tabs flex',
    item: 'flex min-w-0 flex-1',
    icon: 'relative inline-flex shrink-0 [&>svg]:size-6',
    label: 'max-w-full truncate',
  },
});

/**
 * One place of the bottom bar: an icon over its short name, the whole of it pressable. While its
 * destination is the current page or holds it, it is marked by a bar along its top edge, in the
 * primary color, as the column marks its current item, and its text takes the primary color too:
 * a shape, so the mark is not the color's alone. Shared by `SidebarItem` and `AppShell`'s Menu
 * button.
 */
export const sidebarTabStyles = tv({
  extend: focusRing,
  base: "text-surface-foreground-muted before:bg-primary relative flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-0.5 rounded-md px-1 pt-1.5 pb-1 text-xs leading-tight font-medium before:absolute before:inset-x-1/4 before:top-0 before:h-0.5 before:rounded-full before:opacity-0 before:content-['']",
  variants: {
    isCurrent: { true: 'text-primary before:opacity-100' },
    // The Menu button, marked too while the page shown is one no link of the bar leads to.
    isMenu: {
      true: 'group-not-has-[a[aria-current]]/tabs:text-primary group-not-has-[a[aria-current]]/tabs:before:opacity-100',
    },
  },
  // The ring inside the tab's edge, so the bar's edge and the next tab never cut it.
  compoundVariants: [{ isFocusVisible: true, class: '-outline-offset-2' }],
});

/** The sidebar's header: the brand while open, the compact mark centered on the rail. */
export const sidebarHeaderStyles = tv({
  base: 'flex h-16 shrink-0 items-center pt-2',
  variants: {
    isCollapsed: { true: 'justify-center', false: 'px-4' },
  },
});

/**
 * One item: its icon, then its name, count and status marks. On the rail the name and what follows
 * it are not drawn (the link keeps its name in words), the icon is centered, and an alert is a dot
 * on the icon's corner.
 */
export const sidebarItemStyles = tv({
  slots: {
    iconFrame: 'relative inline-flex shrink-0 [&>svg]:size-4.5',
    alertDot: 'absolute -top-1 -right-1 size-2 rounded-full',
    text: 'inline-flex min-w-0 items-center gap-1',
    count: 'text-surface-foreground-muted',
    spinner: 'text-surface-foreground-muted ms-1',
    alertIcon: 'ms-1 size-3.5 shrink-0',
  },
  variants: {
    isCollapsed: {
      true: { iconFrame: 'mx-auto', text: 'hidden' },
    },
    alertTone: {
      warning: { alertDot: 'bg-warning', alertIcon: 'text-warning' },
      error: { alertDot: 'bg-error', alertIcon: 'text-error' },
    },
  },
});
