---
'@skonkwerks/patina': patch
---

`TimeRangePicker` lays an absolute range out as Cloudscape's does: two months side by side, over the start date, start time, end date and end time in one row. On a narrow window it shows one month and two rows. The calendar opens with the range's end, or today, in its last month, and follows a date as it is typed. The times start at midnight and the end of the day. A range that is applied unchanged keeps its exact instants. In a window too short for it, the open picker scrolls between its choice of kind and its buttons, which stay in view, rather than running out of its panel. The words `timeRange.startLabel` and `timeRange.endLabel` are now `startDateLabel` and `endDateLabel`, with `startTimeLabel` and `endTimeLabel` added: an app that translates them renames the two and gives the new ones.
