---
'@skonkwerks/patina': patch
---

A `CartesianChart` band (`arearange`) can follow both of the lines it lies between: `linkedTo: ['p50', 'p95']` shows it only while both are shown, so hiding either line takes the shading with it, and a chart that lacks one of them leaves the band out. A band linked to one line is unchanged.
