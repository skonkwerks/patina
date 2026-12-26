import { tv } from 'tailwind-variants';

export const inlineMetadataStyles = tv({
  slots: {
    // One line: a row keeps its height whatever its values say, so values that do not fit are cut.
    root: 'flex min-w-0 items-center gap-x-2 overflow-hidden whitespace-nowrap',
    item: 'flex min-w-0 shrink items-center gap-x-2',
    // The pipe is muted whatever the values' color: it separates them and says nothing.
    separator: 'text-surface-foreground-muted',
    value: 'min-w-0 truncate',
  },
  variants: {
    size: { sm: { root: 'text-xs' }, md: { root: 'text-sm' } },
    // Muted under a row's title, where the values are secondary; the body text color where the
    // line is the content itself, such as a chart's legend of figures.
    isMuted: {
      true: { root: 'text-surface-foreground-muted' },
      false: { root: 'text-surface-foreground' },
    },
  },
  defaultVariants: { size: 'sm', isMuted: true },
});
