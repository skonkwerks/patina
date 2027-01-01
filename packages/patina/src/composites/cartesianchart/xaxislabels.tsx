'use client';

import type { AxisLabelsProps } from './axislabels.js';

/** How near an end of the axis, in pixels, a label is set against that end instead of centered. */
const EDGE = 32;

/**
 * The x axis' tick labels, under the plot, each centered on its tick; a label near an end of the
 * axis is set against that end, so it never reaches past the chart's side. Hidden from assistive
 * technology, as the y axis' are.
 */
export const XAxisLabels = ({
  scale,
  ticks,
  format,
  width,
  styles,
}: AxisLabelsProps & Readonly<{ width: number }>) => (
  <div aria-hidden className={styles.xLabels()}>
    {ticks.map((tick) => {
      const at = scale.at(tick);
      const shift = at < EDGE ? '0%' : at > width - EDGE ? '-100%' : '-50%';
      return (
        <span
          key={tick}
          className={styles.xLabel()}
          style={{ left: at, transform: `translateX(${shift})` }}
        >
          {format(tick)}
        </span>
      );
    })}
  </div>
);
