import { tv } from 'tailwind-variants';

/**
 * The one heading grammar for pages and sections: the title with its count, the info control and
 * badges beside it, the actions at the right, and one line of description under the title (on a
 * phone, in an app laid out for one, as many as it needs). The `page` and `section` looks differ
 * only here.
 */
export const headerStyles = tv({
  slots: {
    root: 'flex flex-col gap-2',
    row: 'flex flex-wrap items-start justify-between gap-3',
    // The title yields its width to the actions down to its longest word, and the actions go under
    // it when they do not fit beside that. Its width is what the row is broken by; alone on its
    // line it still shrinks, so a word longer than the whole header breaks.
    main: 'w-min min-w-0 flex-auto',
    mediaFrame: 'relative aspect-square',
    media:
      'absolute inset-0 flex items-center justify-center [&>*]:h-full [&>*]:w-full',
    text: 'flex min-w-0 flex-col gap-1',
    titleRow: 'flex flex-wrap items-center gap-x-1 gap-y-1',
    title: 'text-canvas-foreground min-w-0 font-semibold break-words',
    count: 'text-canvas-foreground-muted font-normal',
    info: 'flex items-center',
    badges: 'ms-1 flex shrink-0 items-center gap-1',
    // One line, cut with an ellipsis where the actions leave the title's column narrow; on a phone,
    // in an app laid out for one, where the column is narrow everywhere, it wraps from a tablet's
    // width down, so nothing of it is lost. No hover `title` holds the rest: nothing is available
    // on hover only, out of reach of keyboard and touch.
    // It asks for 8rem beside the actions, whatever its length, and fills the column.
    description: 'text-canvas-foreground-muted w-32 min-w-full text-sm',
    actions: 'flex max-w-full shrink-0 flex-wrap items-center gap-2',
  },
  variants: {
    variant: {
      page: { title: 'text-2xl tracking-tight', count: 'text-xl' },
      section: { title: 'text-lg', count: 'text-base' },
    },
    hasMedia: {
      true: {
        main: 'grid grid-cols-[auto_1fr] items-stretch gap-3',
      },
    },
    hasPhoneLayout: {
      true: { description: 'tablet:truncate' },
      false: { description: 'truncate' },
    },
  },
  defaultVariants: { variant: 'page', hasPhoneLayout: false },
});
