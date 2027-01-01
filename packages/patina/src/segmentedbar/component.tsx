'use client';

import type { ReactNode } from 'react';
import { useLocale } from 'react-aria-components';

import type { Layer } from '../internal/layer.js';
import type { StatusTone } from '../internal/statustone.js';
import { segmentedBarStyles } from './styles.js';

/** A part of the whole. */
export type SegmentedBarSegment = Readonly<{
  /** A unique identifier within the bar. */
  id: string;
  /** The display name in the legend. */
  label: ReactNode;
  /** The value, zero or greater. The width of the segment is its share of the sum of all values. */
  value: number;
  /** The semantic color of the segment and its legend swatch. */
  tone: StatusTone;
}>;

export type SegmentedBarProps = {
  /** The segments, in display order. */
  segments: readonly SegmentedBarSegment[];
  /** The accessible name of the legend, such as "Orders by status". */
  'aria-label': string;
  /** Formats legend values. Defaults to `Intl.NumberFormat` in the current locale. */
  formatValue?: (value: number) => string;
  /**
   * The surface the component is rendered on, which determines its text and track colors. Defaults
   * to `surface`.
   */
  layer?: Layer;
  /** Additional class names for layout, such as margins. */
  className?: string;
};

/**
 * Displays the proportions of a whole as a single horizontal bar with a legend. The bar is hidden
 * from assistive technology; the legend is a list that names every segment with its value. Segments
 * with a value of `0` are listed in the legend but not rendered in the bar.
 */
export const SegmentedBar = ({
  segments,
  'aria-label': label,
  formatValue,
  layer,
  className,
}: SegmentedBarProps) => {
  const numbers = new Intl.NumberFormat(useLocale().locale);
  const format = formatValue ?? ((value: number) => numbers.format(value));
  const styles = segmentedBarStyles({ layer });
  return (
    <div className={styles.root({ className })}>
      <div aria-hidden className={styles.bar()}>
        {segments
          .filter((segment) => segment.value > 0)
          .map((segment) => (
            <div
              key={segment.id}
              className={styles.segment({ tone: segment.tone })}
              style={{ flex: `${String(segment.value)} 1 0` }}
            />
          ))}
      </div>
      {/* `role='list'`: a list styled without markers keeps its list semantics in Safari. */}
      <ul role='list' aria-label={label} className={styles.legend()}>
        {segments.map((segment) => (
          <li key={segment.id} className={styles.item()}>
            <span
              aria-hidden
              className={styles.swatch({ tone: segment.tone })}
            />
            <span>{segment.label}</span>
            <span className={styles.value({ isMuted: segment.value === 0 })}>
              {format(segment.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
