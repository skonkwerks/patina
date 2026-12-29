import { tv } from 'tailwind-variants';

/**
 * The palette's parts: a dialog wider than the default, and under its search field a list of one
 * height whatever the filter leaves, scrolling inside, so the field never moves while the person
 * types. A filter that leaves nothing shows its line in the middle of that list.
 */
export const commandPaletteStyles = tv({
  slots: {
    modal: 'max-w-lg',
    // The palette's list holds one height whatever the search leaves, so the dialog keeps still.
    // The frame the list and its scrollbar stand in, which Patina draws (`ScrollBars`).
    listFrame: 'relative flex min-h-0 flex-col',
    menu: 'scrollbar-drawn drawn-scrollbars:pe-3 h-72 overflow-y-auto outline-0',
    empty:
      'text-overlay-foreground-muted flex h-full items-center justify-center p-4 text-center text-sm',
  },
});
