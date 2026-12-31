---
'@skonkwerks/patina': patch
---

`ZoomablePictureGroup` is a frame around `ZoomablePicture`s that stand side by side and share a view, outside a carousel: it draws one set of zoom controls for them all, with their `actions` once.

`Toggle` and `IconToggle` take `disabledReason`, as `Button` does: the toggle is disabled, stays focusable and as it is, and says why on hover and focus. `IconToggle` takes `hasTooltip`, which shows its name as its tooltip. A toggle given either carries its own tooltip, so no `TooltipTrigger` goes around it; one around a toggle given neither works as before.
