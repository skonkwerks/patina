---
'@skonkwerks/patina': patch
---

`ScrollArea` takes a `ref` to its viewport, the element that scrolls, so an app can focus a named area from code or scroll it. The thin scrollbar Patina draws now also stands in `Dialog` (the centered modal and the modal drawer's body), the side panel, `StateDetails`, `DatePicker`, `DateRangePicker`, `TimeRangePicker` and `MediaViewer`'s details, in place of the browser's; a dialog's sheet on a phone keeps the browser's own. `MediaViewer` takes `layer`, the layer it stands on, which colors that scrollbar.

An app that extends these components' styles finds the scrolling on another part: `dialogStyles` has a `scroller` inside the centered modal, `datePickerStyles`, `timeRangePickerStyles` and `stateDetailsStyles` have a `scroller` inside the popover, which holds the padding, and `mediaViewerStyles` sizes the details on `detailsFrame`. Patina draws a vertical scrollbar alone: content wider than a dialog or the side panel still scrolls sideways, by a trackpad, Shift and the wheel, or the keyboard, but shows no bar for it, so give a wide table or a block of code its own scroller.
