import { tv } from 'tailwind-variants';

/**
 * A card: a bordered box of the surface, its parts one under the other. The footer stays at the
 * bottom when the card is taller than its content, so the footers of the cards in a row align.
 */
export const cardStyles = tv({
  slots: {
    root: 'bg-surface border-surface-border text-surface-foreground flex min-w-0 flex-col rounded-lg border text-sm',
    /** Inside the border, so its corners are rounded by the border's width less. */
    media:
      'overflow-hidden rounded-t-[calc(var(--radius-lg)-1px)] last:rounded-b-[calc(var(--radius-lg)-1px)]',
    body: 'flex min-w-0 flex-col gap-4 p-4',
    header: 'flex flex-wrap items-start justify-between gap-x-4 gap-y-2',
    text: 'flex min-w-0 flex-1 basis-40 flex-col gap-1',
    titleRow: 'flex flex-wrap items-center gap-2',
    title: 'min-w-0 text-base font-semibold wrap-anywhere',
    description: 'text-surface-foreground-muted wrap-anywhere',
    actions: 'flex shrink-0 items-center gap-2',
    footer:
      'border-surface-border mt-auto flex flex-wrap items-center gap-2 border-t px-4 py-3',
  },
});
