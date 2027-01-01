'use client';

import type { SegmentModel } from './model.js';
import { SegmentMark } from './segmentmark.js';
import type { pieChartStyles } from './styles.js';
import type { SegmentWriter } from './words.js';

/**
 * A segment in the legend: its color, name, value and percentage; while it is hidden, the word that
 * says so in the percentage's place.
 */
export const LegendEntry = ({
  segment,
  isHidden,
  writer,
  styles,
}: Readonly<{
  segment: SegmentModel;
  isHidden: boolean;
  writer: SegmentWriter;
  styles: ReturnType<typeof pieChartStyles>;
}>) => (
  <>
    <SegmentMark
      color={segment.color}
      className={styles.legendKey({ isHidden })}
    />
    <span className={styles.legendName({ isHidden })}>{segment.name}</span>{' '}
    <span className={styles.legendValue()}>{writer.value(segment)}</span>{' '}
    <span className={styles.legendShare()}>
      {isHidden ? writer.words.hiddenText : writer.share(segment)}
    </span>
  </>
);
