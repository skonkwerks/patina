---
'@skonkwerks/patina': patch
---

`ZoomablePicture`s that share a view can be lined up: one with a `viewKey` is moved on its own by a drag or an arrow key with Shift held, or by any pan while `isMovedAlone`. The pictures then pan and zoom together with the distance kept, at every scale. The view holds it (`ZoomablePictureView`'s `offsets`, by `viewKey`), so fitting the pictures puts them back in line, and an app that makes a view of its own keeps the `offsets` it was given.
