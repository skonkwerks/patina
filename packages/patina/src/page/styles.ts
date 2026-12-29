import { tv } from 'tailwind-variants';

/**
 * The page column: one gutter and one vertical rhythm for the trail, the header, the notice and
 * the content. The first row holds the trail and, opposite it, the shell's controls for every
 * page. In an app laid out for a phone (`hasPhoneLayout`), the gutter narrows on a phone and the
 * controls stand there from a tablet's width up only, since the shell's top bar carries the app's
 * own on a phone. A workbench fills the content width; with `fill` it takes the window's height
 * and its last child scrolls inside it. A welcome page centers a narrow column.
 */
export const pageStyles = tv({
  slots: {
    root: 'py-6',
    frame: 'px-9',
    column: 'flex min-w-0 flex-col gap-5',
    firstRow: 'flex items-center gap-4',
    trail: 'min-w-0 flex-1',
    pageActions: 'flex shrink-0 items-center gap-2',
    welcomeBody: 'flex flex-1 items-center justify-center px-6 py-10',
    welcomeColumn: 'flex w-full max-w-xl flex-col gap-10',
  },
  variants: {
    layout: {
      workbench: {},
      welcome: { root: 'flex min-h-full flex-col' },
    },
    isFilling: {
      true: {
        root: 'flex h-full flex-col',
        frame: 'flex min-h-0 flex-1 flex-col',
        column: 'min-h-0 flex-1',
      },
    },
    hasPhoneLayout: {
      true: {
        root: 'tablet:py-6 py-4',
        frame: 'tablet:px-9 px-4',
        pageActions: 'tablet:flex hidden',
      },
    },
  },
  defaultVariants: {
    layout: 'workbench',
    isFilling: false,
    hasPhoneLayout: false,
  },
});
