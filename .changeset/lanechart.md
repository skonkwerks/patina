---
'@skonkwerks/patina': patch
---

`LaneChart` is a swimlane chart: a few levels on one time axis, a lane for each, such as the number of bikes at each depot, drawn as steps on one scale, the amounts that moved from one lane to another, and stretches of time and moments marked on a lane or across them all. A person chooses a time, the `cursor`, by a press, a key or a row of its table: each lane's name then shows its value at it, and the app can show more of that time beside the chart (`onCursorChange`). It zooms, has a legend of toggles, a pinned tooltip, a table view, a filter row, a `BoardItem`'s menu and the same states as `CartesianChart`, whose interface it matches wherever the two have the same part. Its own words are `Messages`' `laneChart`.
