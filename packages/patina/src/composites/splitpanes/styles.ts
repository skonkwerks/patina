import { tv } from 'tailwind-variants';

import { focusRing } from '../../internal/focus.js';

/** The width under which panes side by side are stacked: 480px, 640px, 800px, or none. */
export type StackBelow = 'sm' | 'md' | 'lg' | 'never';

export const splitPanesStyles = tv({
  slots: {
    // The container whose width decides whether the panes are stacked.
    root: '@container h-full min-h-0 w-full min-w-0',
    panes: [
      'flex h-full min-h-0 w-full min-w-0',
      // While a divider is dragged, an embedded page in a pane would keep the pointer's moves.
      'has-[>[data-moving]]:*:pointer-events-none',
    ],
  },
  variants: {
    orientation: {
      horizontal: { panes: 'has-[>[data-moving]]:cursor-col-resize' },
      vertical: { panes: 'flex-col has-[>[data-moving]]:cursor-row-resize' },
    },
    stackBelow: { sm: {}, md: {}, lg: {}, never: {} },
  },
  compoundVariants: [
    {
      orientation: 'horizontal',
      stackBelow: 'sm',
      class: {
        panes:
          '@max-[480px]:flex-col @max-[480px]:gap-4 @max-[480px]:overflow-auto',
      },
    },
    {
      orientation: 'horizontal',
      stackBelow: 'md',
      class: {
        panes:
          '@max-[640px]:flex-col @max-[640px]:gap-4 @max-[640px]:overflow-auto',
      },
    },
    {
      orientation: 'horizontal',
      stackBelow: 'lg',
      class: {
        panes:
          '@max-[800px]:flex-col @max-[800px]:gap-4 @max-[800px]:overflow-auto',
      },
    },
  ],
});

/**
 * A pane takes its size from variables the component sets. Stacked, it is as tall as its content, and
 * a collapsed one is shown, since its divider is not.
 */
export const splitPaneStyles = tv({
  base: 'flex-[var(--split-pane-weight)_var(--split-pane-weight)_var(--split-pane-size)] overflow-hidden',
  variants: {
    orientation: {
      horizontal: 'max-w-(--split-pane-max) min-w-(--split-pane-min)',
      vertical: 'max-h-(--split-pane-max) min-h-(--split-pane-min)',
    },
    isCollapsed: { true: 'invisible' },
    stackBelow: { sm: '', md: '', lg: '', never: '' },
  },
  compoundVariants: [
    {
      orientation: 'horizontal',
      stackBelow: 'sm',
      class:
        '@max-[480px]:visible @max-[480px]:max-w-none @max-[480px]:min-w-0 @max-[480px]:flex-none',
    },
    {
      orientation: 'horizontal',
      stackBelow: 'md',
      class:
        '@max-[640px]:visible @max-[640px]:max-w-none @max-[640px]:min-w-0 @max-[640px]:flex-none',
    },
    {
      orientation: 'horizontal',
      stackBelow: 'lg',
      class:
        '@max-[800px]:visible @max-[800px]:max-w-none @max-[800px]:min-w-0 @max-[800px]:flex-none',
    },
  ],
});

/** The content scrolls inside the pane, so its padding takes no room from a collapsed one. */
export const splitPaneContentStyles = tv({ base: 'size-full overflow-auto' });

/** The divider: a line with a grip in its middle, both in the primary color while it is used. */
export const splitPaneDividerStyles = tv({
  slots: {
    root: [
      focusRing.base,
      // Each pane brings the divider before it, which the first has no use for.
      'relative z-10 flex shrink-0 touch-none items-center justify-center rounded-sm select-none first:hidden',
      // A finger finds it on either side.
      'pointer-coarse:before:absolute',
    ],
    line: 'bg-surface-border absolute',
    grip: 'bg-control-border relative rounded-full',
  },
  variants: {
    orientation: {
      horizontal: {
        root: 'w-3 cursor-col-resize pointer-coarse:before:-inset-x-1.5 pointer-coarse:before:inset-y-0',
        line: 'inset-y-0 w-px',
        grip: 'h-8 w-1',
      },
      vertical: {
        root: 'h-3 cursor-row-resize pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-1.5',
        line: 'inset-x-0 h-px',
        grip: 'h-1 w-8',
      },
    },
    isActive: {
      true: {
        line: 'bg-primary forced-colors:bg-[Highlight]',
        grip: 'bg-primary forced-colors:bg-[Highlight]',
      },
      false: { grip: 'forced-colors:bg-[ButtonText]' },
    },
    isFocusVisible: {
      true: { root: focusRing.variants.isFocusVisible.true },
      false: { root: focusRing.variants.isFocusVisible.false },
    },
    stackBelow: { sm: {}, md: {}, lg: {}, never: {} },
  },
  compoundVariants: [
    {
      orientation: 'horizontal',
      stackBelow: 'sm',
      class: { root: '@max-[480px]:hidden' },
    },
    {
      orientation: 'horizontal',
      stackBelow: 'md',
      class: { root: '@max-[640px]:hidden' },
    },
    {
      orientation: 'horizontal',
      stackBelow: 'lg',
      class: { root: '@max-[800px]:hidden' },
    },
  ],
});
