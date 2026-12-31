---
'@skonkwerks/patina': patch
---

`TimelineChart` is a timeline chart, as a Gantt chart is: it shows things that started and ended, a row for each, on one time axis, such as the runs of a job or deliveries: a bar for when each ran, how long it took at its end, steps within it, how it ended, and a target it should have met. An open row runs to `now`, and events and thresholds stand on a row of their own over the others. A press pins a row's tooltip, or with `selectionMode='single'` selects the row, for a page that shows its details beside the chart; the rows' names are then a list. It zooms, has a legend of toggles, a table view, a filter row, a `BoardItem`'s menu and the same states as `CartesianChart`, and another `rangeKey` ends a zoom. More rows than `maxChartHeight` holds scroll under the axis. Its own words are `Messages`' `timelineChart`.
