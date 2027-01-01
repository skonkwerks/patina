'use client';

import type { AxisLabelsProps } from './axislabels.js';

/**
 * The y axis' tick labels, in a column beside the plot as tall as it, each centered on its tick.
 * Every label also stands, invisible and with no height, in the column's flow, so the column is as
 * wide as its widest label, with no measuring. They are hidden from assistive technology, which
 * reads the values from the chart's readout and table.
 */
export const YAxisLabels = ({
  scale,
  ticks,
  format,
  height,
  styles,
}: AxisLabelsProps & Readonly<{ height: number }>) => (
  <div aria-hidden className={styles.yLabels()} style={{ height }}>
    {ticks.map((tick) => (
      <span key={`sizer-${String(tick)}`} className={styles.ySizer()}>
        {format(tick)}
      </span>
    ))}
    {ticks.map((tick) => (
      <span
        key={tick}
        className={styles.yLabel()}
        style={{ top: scale.at(tick) }}
      >
        {format(tick)}
      </span>
    ))}
  </div>
);
