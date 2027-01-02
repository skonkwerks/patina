---
'@skonkwerks/patina': patch
---

An error in a `TextField`, `TextArea`, `TextDropArea`, `DateField`, `TimeField`, `DatePicker` or `DateRangePicker` without a `value` clears as soon as the entry is valid, not when the field loses focus. Previously, the error disappeared during the press on the submit button and moved the button, so the press could have no effect.
