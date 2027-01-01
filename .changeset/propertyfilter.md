---
'@skonkwerks/patina': patch
---

`PropertyFilter` filters the rows of a table by their properties, in the table's `filter` slot. The user types a filter such as `Status = Open` with suggestions for the property, the operator and the value, or chooses a date or several values in an editor. Each filter is a chip that can be edited or removed, and a row must match all of them or any. Text without a property is searched in every one. Properties are text, numbers, dates or a fixed set of values, and the filters are plain data, to send to a server or to save; `parsePropertyFilterQuery` reads them back.

`useCollection` takes `propertyFiltering` and returns `propertyFilterProps`, to filter the rows in the browser.
