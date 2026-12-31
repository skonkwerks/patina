---
'@skonkwerks/patina': patch
---

`InlineSeparator` is a mark between items on one line, in text or between controls: a pipe (the default, a thin line a little shorter than the text), a dot, a dash or a slash (`mark`), at the text's own size, in the muted color of its layer (`layer`), hidden from assistive technology. It brings no space of its own, so the row's gap, or its `className` in a line of text, sets the space around it. `InlineMetadata` draws its pipe with it, so its pipe is now that shorter, thinner line; its styles no longer have a `separator` slot.

`Tab` takes `tooltip`, the full name of a tab that shows only an icon: its tooltip on hover and keyboard focus, and its accessible name. It takes `end`, a sign at its end: `content`, something small such as a warning icon or a count, and `label`, what that says in words, read after the tab's name and shown after it in the tooltip. `TabList` takes `size='sm'`, with less space in and between its tabs, for a row of icons in a narrow column.
