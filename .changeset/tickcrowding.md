---
'@skonkwerks/patina': patch
---

Horizontal axes of `CartesianChart`, `LaneChart` and `TimelineChart` stay readable on narrow screens. A `tickInterval` that would put labels on top of each other is raised to a multiple that fits, category names included; a short time axis that had a single tick, such as one month of days, has at least two; and a tick on its own is labeled with its day or time instead of its year.
