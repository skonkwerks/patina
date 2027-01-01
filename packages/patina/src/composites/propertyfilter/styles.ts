'use client';

import { tv } from 'tailwind-variants';

import { overlayOptionStyles } from '../../aria/popover/index.js';
import { fieldBoxStyles } from '../../internal/field.js';

/**
 * The property filter's look: the box as wide as a text filter's, the count of matches after it,
 * and under it the filters, with what joins them before and what clears them after.
 */
export const propertyFilterStyles = tv({
  slots: {
    root: 'flex min-w-0 flex-col gap-2',
    inputRow: 'flex max-w-[40.5rem] items-end gap-3',
    field: 'min-w-0 flex-1',
    icon: 'text-input-placeholder size-4 shrink-0',
    input:
      'placeholder:text-input-placeholder h-full min-w-0 flex-1 bg-transparent outline-0',
    popover: 'flex w-(--trigger-width) min-w-64 flex-col overflow-hidden',
    // The list scrolls, not the popover, as a combo box's does.
    list: 'scrollbar-drawn drawn-scrollbars:pe-3 max-h-80 min-h-0 flex-1 overflow-auto p-1 outline-0',
    optionText: 'min-w-0 flex-1 wrap-break-word',
    optionDescription: 'text-overlay-foreground-muted shrink-0',
    count:
      'text-surface-foreground flex h-8 shrink-0 items-center text-sm whitespace-nowrap',
    tokensRow: 'flex flex-wrap items-center gap-x-3 gap-y-2',
    operation: 'w-32',
    tokens: 'w-auto min-w-0',
    // As wide as the choice of several values grows, so the fields are all one width.
    editor: 'w-72 max-w-full',
    form: 'flex flex-col gap-4',
    actions: 'flex justify-end gap-2',
  },
});

/** The box around the input: the shared field box, one line tall. */
export const propertyFilterFieldStyles = tv({
  extend: fieldBoxStyles,
  base: 'flex h-8 items-center gap-2 pr-1 pl-2.5',
});

/** A suggestion: an option on an overlay, without the room for a check, since none stays chosen. */
export const propertyFilterOptionStyles = tv({
  extend: overlayOptionStyles,
});
