import { tv } from 'tailwind-variants';

/**
 * The parts of `TimeRangePicker`: a field's column (`group`, so the trigger draws the invalid border
 * the root marks), the box that holds the trigger and the clear control over its end, the trigger's
 * icon and text, and the popover's panel: the pane of the kind chosen and the app's refusal.
 */
export const timeRangePickerStyles = tv({
  slots: {
    root: 'group',
    box: 'relative',
    trigger: 'w-full',
    clear: 'absolute inset-y-0 end-0.5 my-auto',
    icon: 'size-4 shrink-0',
    value: 'min-w-0 flex-1 truncate text-start',
    placeholder: 'text-input-placeholder min-w-0 flex-1 truncate text-start',
    popover: 'max-w-[calc(100vw-1rem)]',
    dialog: 'w-80 max-w-full p-4 outline-0',
    pane: 'flex flex-col gap-4',
    custom: 'flex items-start gap-3',
    duration: 'w-28 shrink-0',
    unit: 'min-w-0 flex-1',
    dates: 'flex flex-col gap-3',
    zone: 'text-overlay-foreground-muted text-xs',
    error: 'text-error text-sm',
  },
  variants: {
    // The text ends before the clear control.
    hasClear: { true: { trigger: 'pe-9' } },
  },
});
