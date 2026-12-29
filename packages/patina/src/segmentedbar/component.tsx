import type { ReactNode } from 'react';
import { useLocale } from 'react-aria-components';

import type { Layer } from '../internal/layer.js';
import type { StatusTone } from '../internal/statustone.js';
import { segmentedBarStyles } from './styles.js';

/** One part of the whole. */
export type SegmentedBarSegment = Readonly<{
  /** Stable within the bar, such as the part's key; its identity. */
  id: string;
  /** The part's name, such as "Delivered", which the legend shows. */
  label: ReactNode;
  /** How much of the whole it is: zero or more. */
  value: number;
  /**
   * What the part's state means, which colors it in the bar and its swatch: `neutral`, `info`,
   * `success`, `warning` or `error`. The legend names every part, so its color is never the only
   * way to tell it.
   */
  tone: StatusTone;
}>;

export type SegmentedBarProps = {
  /** The parts, in the order the bar draws them from its start. */
  segments: readonly SegmentedBarSegment[];
  /** The legend's name, such as "Orders by status". */
  'aria-label': string;
  /** How a value is written in the legend: the locale's number format unless given. */
  formatValue?: (value: number) => string;
  /** The layer the bar stands on: `surface` (the default), `canvas` or `overlay`. */
  layer?: Layer;
  /** Layout only, such as a margin. */
  className?: string;
};

/**
 * A whole's composition: a bar of its parts, each as wide as its share, and a legend that names
 * every part with its value, a zero part included. The bar is decoration, hidden from assistive
 * technology; the legend, a named list, says it all in words, so no part is told by its color
 * alone. A part with no value takes no room in the bar; with no value in any part the bar is empty.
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
