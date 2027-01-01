'use client';

import type { ChartGeometry } from './geometry.js';
import type { cartesianChartStyles } from './styles.js';

type ZoomBandProps = Readonly<{
  geometry: Pick<ChartGeometry, 'isInverted' | 'x' | 'slotWidth'>;
  /** The range chosen so far, its ends in either order. */
  from: number;
  to: number;
  styles: ReturnType<typeof cartesianChartStyles>;
}>;

/** The range being chosen, washed over the plot from one end to the other, columns whole. */
export const ZoomBand = ({ geometry, from, to, styles }: ZoomBandProps) => {
  const { isInverted, x, slotWidth } = geometry;
  const [a, b] = [x.at(from), x.at(to)];
  const start = Math.min(a, b) - slotWidth / 2;
  const length = Math.abs(a - b) + slotWidth;
  return (
    <div
      aria-hidden
      data-zoomband
      className={styles.zoomBand({ isInverted })}
      style={
        isInverted
          ? { top: start, height: length }
          : { left: start, width: length }
      }
    />
  );
};
