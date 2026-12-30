---
'@skonkwerks/patina': patch
---

Add `PieChart`: the few parts of a whole as a pie, or as a donut with a figure in its middle, with props that follow Cloudscape's `PieChart` and match `CartesianChart`. Its legend names every segment with its value and percentage and shows or hides it, its tooltip follows the pointer and the arrow keys and can be pinned, a table shows the same values, and a segment too small to see is drawn at the least size that shows. Its words are the new `pieChart` group of `Messages`.

In a narrow `CartesianChart`, the choice of Chart and Table goes under the legend instead of over its items. After a refresh, its crosshair, its pinned tooltip and a legend's highlight do not come back for data that went away, a hidden series missing from one refresh stays hidden, and series asked for through the `ref` before there are any are shown once they come. A pinned tooltip follows its mark when new data or a new size moves it.
