---
'@skonkwerks/patina': patch
---

`BoardItem` takes `info`, a control right beside its title such as an `InfoButton`, and `badges` after it, such as a state `Chip`, as `Header` does; in a narrow item the badges go under the title. With `hasChartMenu`, the controls of the chart in the item, its choice of Chart or Table and its zoom's, fold into one menu in the title bar, and the drawing takes their room.

In `CartesianChart` and `PieChart`, the controls beside the legend stand level with its foot, not its top, and a legend item keeps its words on one line, at their start, unless they are wider than the chart: the controls go under the legend sooner instead. The row that holds them is now a CSS size container: a chart no longer takes its width from its legend, so in a box that shrinks to its content, give the chart a width. Added words: `board.chartMenuLabel` and `chart.cancelZoomLabel`; an app with a whole `Messages` of its own adds them.
