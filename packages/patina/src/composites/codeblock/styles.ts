import { tv } from 'tailwind-variants';

import { focusVisibleRing } from '../../internal/focus.js';

/**
 * A code block: the surface's box, a header when it has something to show, and the code, which
 * scrolls inside it. The code's colors are the theme's own text colors, each held to be read on the
 * surface, so code is readable in every theme.
 */
export const codeBlockStyles = tv({
  slots: {
    root: 'bg-surface border-surface-border text-surface-foreground flex min-w-0 flex-col rounded-lg border text-sm',
    header:
      'border-surface-border flex min-h-10 shrink-0 items-center gap-2 border-b py-1 ps-4 pe-1.5',
    title:
      'text-surface-foreground-muted min-w-0 flex-1 truncate font-mono text-xs',
    body: 'flex min-h-0 flex-1 items-start',
    /** Scrolls both ways, unlike a `ScrollArea`, so a long line can be read to its end. */
    scroller: `scrollbar-visible max-h-full min-w-0 flex-1 self-stretch overflow-auto rounded-lg ${focusVisibleRing()} -outline-offset-2`,
    /** Beside the code, so the button never covers it. */
    corner: 'p-1.5',
    pre: 'py-3 font-mono text-[0.8125rem] leading-5',
    line: 'px-4',
    number:
      'text-surface-foreground-muted min-w-(--code-number-width) shrink-0 pe-4 text-end select-none',
    text: 'min-w-0 flex-1',
  },
  variants: {
    isWrapped: {
      true: { pre: 'wrap-anywhere whitespace-pre-wrap' },
      false: { pre: 'w-max min-w-full' },
    },
    hasLineNumbers: { true: { line: 'flex' }, false: { line: 'block' } },
  },
});

/** The color of each kind of token. */
export const TOKEN_COLORS = {
  keyword: 'text-error',
  name: 'text-info',
  constant: 'text-warning',
  string: 'text-success',
  comment: 'text-surface-foreground-muted',
} as const;
