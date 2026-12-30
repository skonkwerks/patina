import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';

/**
 * The board. An item glides to a new place, unless the person asks for less motion, and never while
 * the pointer holds it. While it is held, the board's `square`s show, those it will take in the
 * primary color.
 */
export const boardStyles = tv({
  slots: {
    root: 'relative w-full rounded-lg',
    cell: 'absolute',
    square: 'absolute rounded-md',
    // Clear of a bar that stands over the page's top or bottom edge.
    landing:
      'pointer-events-none absolute flex scroll-my-20 flex-col justify-between',
    landingEnd: 'h-10 scroll-my-20',
    empty: 'flex h-full items-center justify-center',
  },
  variants: {
    isHeld: {
      true: { cell: 'z-20 opacity-60 select-none' },
      false: {
        cell: 'transition-[inset-inline-start,top,translate] duration-200 motion-reduce:transition-none',
      },
    },
    isRaised: { true: { cell: 'z-10' } },
    isTarget: {
      true: { square: 'bg-primary/40' },
      false: { square: 'bg-surface-hover' },
    },
    isFocusVisible: {
      true: { root: focusRing({ isFocusVisible: true }) },
      false: { root: focusRing({ isFocusVisible: false }) },
    },
    isEmpty: {
      true: {
        root: 'border-surface-border border border-dashed',
      },
    },
  },
});

/** One item on the board: a bar with its title and controls over its content, which takes the rest. */
export const boardItemStyles = tv({
  slots: {
    root: 'bg-surface border-surface-border relative flex h-full flex-col rounded-lg border',
    header: 'flex min-h-11 items-center gap-1 px-2 pt-1.5',
    // Where the bar is narrow the badges go under the title, and only then is a long title cut.
    titleRow: 'flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5',
    titleGroup: 'flex max-w-full min-w-0 items-center gap-1',
    title: 'text-surface-foreground min-w-0 truncate text-sm font-semibold',
    info: 'flex shrink-0 items-center',
    badges: 'flex min-w-0 items-center gap-1 overflow-hidden',
    actions: 'flex shrink-0 items-center gap-1',
    // Its place in the bar holds only the menu.
    chartMenu: 'contents',
    // The padding also leaves room for a focus ring and a chart's top label, which stand past their
    // boxes and which the scrolling box would cut.
    content: 'text-surface-foreground min-h-0 flex-1 overflow-auto p-3',
    resize: 'absolute end-0 bottom-0',
  },
  variants: {
    isArranging: {
      true: { root: 'border-primary ring-primary shadow-lg ring-1' },
    },
    // With no move control before it, the title lines up with the content.
    isReadOnly: {
      true: { titleRow: 'ps-1' },
      // The resize control has the corner to itself.
      false: { content: 'pb-7' },
    },
  },
});

/** A control that moves or resizes an item, and the arrows it opens. */
export const arrangeControlStyles = tv({
  slots: {
    root: 'relative shrink-0',
    // A finger on it drags the item rather than scrolling the page.
    handle: 'block touch-none',
    icon: 'h-4 w-4',
    arrows:
      'bg-overlay text-overlay-foreground border-overlay-border absolute z-10 flex w-max gap-0.5 rounded-md border p-1 shadow-lg',
  },
  variants: {
    kind: {
      move: { handle: '[&>button]:cursor-grab', arrows: 'top-full mt-1' },
      resize: {
        handle:
          'group/grip [&>button]:cursor-nwse-resize [&>button]:hover:bg-transparent rtl:[&>button]:cursor-nesw-resize',
        // Tucked into the item's corner, within a control large enough to take hold of. The lines
        // brighten under the pointer and while it is in use; a fill would stand past the corner.
        icon: 'text-surface-foreground-muted group-hover/grip:text-surface-foreground group-has-aria-pressed/grip:text-surface-foreground translate-1 transition-colors rtl:-translate-x-1 rtl:-scale-x-100',
        arrows: 'bottom-full mb-1',
      },
    },
    // They open toward the middle of the board, so that none stands past its edge.
    opensToStart: { true: { arrows: 'end-0' }, false: { arrows: 'start-0' } },
  },
});

/** The palette: a list of the items not on the board, each a card to drag or add. */
export const boardPaletteStyles = tv({
  slots: {
    root: 'rounded-lg',
    list: 'flex flex-col gap-2',
    item: 'bg-surface border-surface-border flex cursor-grab items-center gap-2 rounded-lg border p-2 ps-3',
    grip: 'text-surface-foreground-muted h-4 w-4 shrink-0',
    text: 'min-w-0 flex-1',
    title: 'text-surface-foreground block truncate text-sm font-medium',
    description: 'text-surface-foreground-muted block text-xs',
    icon: 'h-4 w-4',
  },
  variants: {
    isDragging: { true: { item: 'opacity-50' } },
    isFocusVisible: {
      true: { root: focusRing({ isFocusVisible: true }) },
      false: { root: focusRing({ isFocusVisible: false }) },
    },
  },
});
