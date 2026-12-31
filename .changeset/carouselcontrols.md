---
'@skonkwerks/patina': patch
---

In a `Carousel`, `MediaViewer` or `MediaViewerDialog`, the zoom controls of a `ZoomablePicture` stand still in the frame's lower end corner while the slides turn, instead of sliding with each picture, and keep the focus on a turn to the picture beside. They act on the slide shown, and are gone on a slide with no `ZoomablePicture`, such as a video. Nothing changes in how an app draws its slides. Pictures side by side in one slide have one set of controls when they are given the same `view` and the same `onViewChange` function; otherwise each keeps its own. A swipe that starts on the controls no longer turns the carousel. A `ZoomablePicture` anywhere else keeps its controls as before.

A carousel's turn slides in from the correct side when slides arrive or leave in the same update as the turn, and a slide that arrives or leaves before the one shown while a turn is under way no longer cuts it short. When the slide shown leaves and the next one takes its exact place, that one still appears without sliding.
