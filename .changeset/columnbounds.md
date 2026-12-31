---
'@skonkwerks/patina': patch
---

`CartesianChart` displays only the data within `xAxis.min` and `xAxis.max`. Data beyond a set bound was drawn over the axis labels; it is now left out of the plot, tooltip, table and y-axis scale, and a line that crosses a bound is cut there. A bound that would cut a column in half is extended so that the column is displayed whole, except on a `logarithmic` axis.
