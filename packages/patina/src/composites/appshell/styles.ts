import { tv } from 'tailwind-variants';

/**
 * The shell, filling the height it is given (the app gives `html`, `body` and its root element the
 * full height): the sidebar, the scrolling main area and the side panel side by side. In an app
 * laid out for a phone (`hasPhoneLayout`), below a tablet's width the sidebar leaves the row: a top
 * bar over the main area holds the app's brand and controls, and a tab bar under it the app's main
 * places and the Menu tab, clear of the phone's home indicator.
 */
export const appShellStyles = tv({
  slots: {
    root: 'flex h-full',
    topBar:
      'bg-surface border-surface-border text-surface-foreground flex h-14 shrink-0 items-center gap-2 border-b px-4',
    sidebar: 'flex min-h-0',
    // `relative`: a visually hidden part in the page (React Aria's, or an app's `sr-only` text) is
    // placed against the main area and scrolls inside it; against the page it would stretch the
    // window's own scroll below the shell, from its place far down a long page.
    // The page and the tray under it, which takes its room from the page and none while it is empty.
    column: 'flex min-h-0 min-w-0 flex-1 flex-col',
    main: 'relative min-h-0 min-w-0 flex-1 overflow-auto',
    tray: 'shrink-0',
    tabBar:
      'bg-surface border-surface-border flex shrink-0 border-t px-1 pb-[env(safe-area-inset-bottom,0px)]',
  },
  variants: {
    hasPhoneLayout: {
      true: { root: 'tablet:flex-row flex-col', sidebar: 'tablet:flex hidden' },
    },
  },
  defaultVariants: { hasPhoneLayout: false },
});
