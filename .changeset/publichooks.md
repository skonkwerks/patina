---
'@skonkwerks/patina': patch
---

The hooks an application uses behave as their names say:

- `useSidePanelHold`: each call holds the panel by itself, so one write's end no longer lifts another's hold. A hold keeps the content it was started from, and a hold from outside the panel's content no longer stops a closed panel from opening.
- `useSidePanel`: `toggle` compares the `surface`, so the button of another item shows that item instead of closing the panel. Content with its own state, such as a form, needs a `key` from the `surface`, as with `open`. `close` takes effect when it is called from the handler that opened the panel, and takes a `surface` to close only that item's content. The functions of the panel no longer depend on the render they came from.
- `useCollection`: the page is kept while the rows are briefly empty, such as while they are loaded again. `clearSearch` no longer moves focus; the button in the empty state still does. `filtering.noMatchState` also takes a function that receives `clearSearch`, for a custom button. A `pageSize` below `1` throws a `RangeError`.
- `useCarouselState`: `turnTo` a slide that is not in the set yet, such as one added in the same event handler, displays it when it arrives.
- `useFileDrop`: its options have a type, `UseFileDropOptions`.

`useSidePanelState`, its type `SidePanelState`, and `useIsDismissDisabled` are no longer exported. They had no use outside the package.
