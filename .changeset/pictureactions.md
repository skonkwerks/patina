---
'@skonkwerks/patina': patch
---

`ZoomablePicture` takes `actions`: the app's own controls, one or several, at the end of its zoom controls' bar, after a pipe that is drawn only when there are some. In a `Carousel` or a `MediaViewer` they stand still with the zoom controls through a turn and keep the focus when the next slide gives the same ones; when it does not, the carousel takes the focus. In a room too narrow for one row, the bar wraps instead of being cut off.

The keys and presses in something opened from a slide or a picture, such as a menu, no longer turn the `Carousel` or zoom or pan the `ZoomablePicture` around it.
