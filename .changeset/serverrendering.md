---
'@skonkwerks/patina': patch
---

Patina supports server rendering, including React Server Components and the Next.js App Router:

- Every module with a component, a hook or a context is marked `'use client'`, so a server component imports from `@skonkwerks/patina` directly.
- Dates and times are written with ordinary spaces everywhere, so a time field's text is the same on the server and in the browser.
- `Calendar` and `RangeCalendar` mark the browser's today after hydration when the server is on another day.
- `TimeRangePicker` shows a local range in UTC in the server's HTML, and in the browser's time zone once the page is hydrated.
- `CartesianChart`, `PieChart`, `LaneChart` and `TimelineChart` take `initialWidth`, for server rendering only: the width at which the server draws the plot, which it cannot measure. Without it, the plot is drawn once the page is hydrated, as before. An app rendered in the browser alone does not need it.
