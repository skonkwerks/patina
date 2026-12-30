import { tv } from 'tailwind-variants';

/**
 * The open panel's width, which its frame also takes: the two must be the same, or the frame's
 * last pixel is cut or a gap shows.
 */
const PANEL_WIDTH = 'w-[var(--side-panel-width,24rem)]';

/**
 * The side panel: a column at the right edge, as wide as `--side-panel-width` (24rem unless the
 * app sets it), that has no width while closed and pushes the page aside when open. It sits on the
 * overlay layer, owns its scrolling, and keeps its title and close control at the top.
 */
export const sidePanelStyles = tv({
  slots: {
    root: 'bg-overlay text-overlay-foreground shrink-0 overflow-hidden transition-[width] duration-200 motion-reduce:transition-none',
    // The start border is the frame's, inside its width, so the frame is exactly as wide as the
    // open panel: a border on the panel would leave its content box a pixel narrower than the
    // frame, cutting the content's last pixel and letting a focus at its end scroll it sideways.
    // The frame keeps its width while the panel's animates, so the content never reflows.
    frame: `border-overlay-border relative flex h-full ${PANEL_WIDTH} flex-col border-s`,
    header:
      'border-overlay-border flex min-h-14 shrink-0 items-center justify-between gap-3 border-b px-5 py-2',
    // A long title wraps rather than being cut: it names what the panel is about.
    title: 'min-w-0 text-lg font-semibold break-words',
    closeIcon: 'size-4',
    // Its scrollbar is Patina's (`ScrollBars`), over the padding at its end.
    body: 'scrollbar-drawn min-h-0 flex-1 overflow-auto p-5',
  },
  variants: {
    isOpen: {
      true: { root: PANEL_WIDTH },
      false: { root: 'w-0' },
    },
  },
});
