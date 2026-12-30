---
'@skonkwerks/patina': patch
---

`TimeRangePicker` shows and takes an absolute range's times on the person's own clock, with a choice of UTC beside them; the choice is only for typing and reading, and `onChange` always reports the times in UTC. Changing the clock keeps the instants. **With no `timeZone`, the picker starts on local time, where it was in UTC:** an app whose chart keeps its axis in UTC holds the choice with `timeZone` and the new `onTimeZoneChange` and gives it to the chart's `xAxis.timeZone` too, or sets `timeZone='UTC'` to keep the picker as it was. `timeRangeBounds` also takes `local`. Added words: `timeRange.zoneLabel`, `localZoneLabel` and `utcZoneLabel`.
