import { tv } from 'tailwind-variants';

/**
 * The parts of `TimeRangePicker`: a field's column (`group`, so the trigger draws the invalid border
 * the root marks), the box that holds the trigger and the clear control over its end, the trigger's
 * icon and text, and the popover's form: the pane of the kind chosen and the app's refusal.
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
    // In a window too short for it, the pane scrolls between the choice of kind and the buttons,
    // which stay in view; the popover scrolls only once the pane is at its least height. The pane
    // reaches past its content on each side, so its edge does not cut a focus ring, and at its end
    // over the dialog's padding, where its scrollbar stands.
    popover: 'max-w-[calc(100vw-1rem)]',
    scroller: 'flex flex-col',
    dialog: 'flex min-h-0 max-w-full flex-col p-4 outline-0',
    form: 'min-h-0 max-w-full',
    paneFrame: 'relative -my-1 -ms-1 -me-4 flex min-h-32 flex-col',
    pane: 'scrollbar-drawn flex min-h-0 flex-1 flex-col gap-4 overflow-auto py-1 ps-1 pe-4',
    custom: 'flex items-start gap-3',
    duration: 'w-28 shrink-0',
    unit: 'min-w-0 flex-1',
    calendar: 'self-center',
    dates: 'grid grid-cols-2 items-start gap-x-2 gap-y-3',
    zone: 'flex flex-wrap items-center gap-x-3 gap-y-2',
    zoneName: 'text-overlay-foreground-muted text-xs',
    error: 'text-error text-sm',
  },
  variants: {
    // Two months side by side where the window has room for them: two of 14rem and their gap.
    isAbsolute: {
      true: { form: 'tablet:w-118 w-72' },
      false: { form: 'w-72' },
    },
    // Its dates and times stand in one row there, a date wider than a time, and in two rows on a
    // narrower window.
    hasTimes: {
      true: {
        dates: 'tablet:grid-cols-[repeat(2,minmax(0,5fr)_minmax(0,4fr))]',
      },
    },
    // The text ends before the clear control.
    hasClear: { true: { trigger: 'pe-9' } },
  },
});
