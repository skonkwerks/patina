---
'@skonkwerks/patina': patch
---

The hooks an application uses behave as their names say:

- `useSidePanelHold`: each call holds the panel by itself, so one write's end no longer lifts another's hold. A hold keeps the content it was started from, if content that is replaced has a `key`, and a hold from outside the panel's content no longer stops a closed panel from opening.
- `useSidePanel`: `toggle` compares the `surface`, so the button of another item shows that item instead of closing the panel. Content with its own state, such as a form, needs a `key` from the `surface`, as with `open`. `close` takes effect when it is called from the handler that opened the panel, and takes a `surface` to close only that item's content. `open`, `toggle` and `close` are the same functions on every render, so an effect can depend on them. Focus returns when `toggle` closes the panel from its own content, and when the component that opened the panel is removed.
  `isHeld` says whether a hold keeps the panel open, to disable the buttons that open it.
- `useCollection`: the page is kept while the rows are briefly empty, such as while they are loaded again. `clearSearch` no longer moves focus; the button in the empty state still does. `filtering.noMatchState` also takes a function that receives `clearSearch`, for a custom button. The returned functions are the same on every render. A `pageSize` below `1` throws a `RangeError`.
- `useCarouselState`: `turnTo` a slide that is not in the set yet, such as one added in the same event handler, displays it when it arrives. `turnBy` and `turnTo` are the same functions on every render.
- `useFileDrop`: its options have a type, `UseFileDropOptions`.

`useSidePanelState`, its type `SidePanelState`, and `useIsDismissDisabled` are no longer exported. They had no use outside the package.

`useCarouselKeyboard` takes its second argument as options: write `useCarouselKeyboard(state, { isPending })` in place of `useCarouselKeyboard(state, isPending)`.
