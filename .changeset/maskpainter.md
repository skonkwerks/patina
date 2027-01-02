---
'@skonkwerks/patina': patch
---

`MaskPainter` shows a picture to paint an area on with a brush, and gives the area as a mask: a PNG of the picture's own width and height, white on black or transparent in black, with every pixel fully painted or not at all. It paints and erases with a mouse, a pen, a finger or the keyboard, and has a brush size, Undo and Clear. `MaskPainterDialog` shows it in a dialog that gives the mask when the user completes it, and opens again with one made earlier. Its words are the `maskPainter` group of `I18nProvider`'s `messages`.
