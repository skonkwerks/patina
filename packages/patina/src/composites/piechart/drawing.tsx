'use client';

import type { LabelPlace, Ring, Slice } from './geometry.js';
import type { pieChartStyles } from './styles.js';

type Styles = ReturnType<typeof pieChartStyles>;

/** The figure's size for the hole it stands in, in pixels, and the least and most it takes. */
const FIGURE_SIZE = 0.21;
const [LEAST_FIGURE, MOST_FIGURE] = [12, 36];

/** The donut's middle: the app's figure, sized for the hole, over its line. */
export const Center = ({
  id,
  ring,
  title,
  description,
  styles,
}: Readonly<{
  id: string;
  ring: Ring;
  title: string | undefined;
  description: string | undefined;
  styles: Styles;
}>) => {
  const hole = ring.hole * 2;
  return (
    <div
      id={id}
      className={styles.pieCenter()}
      style={{ left: ring.x, top: ring.y, maxWidth: hole * 0.86 }}
    >
      {Boolean(title) && (
        <span
          className={styles.pieCenterTitle()}
          style={{
            fontSize: Math.min(
              MOST_FIGURE,
              Math.max(LEAST_FIGURE, hole * FIGURE_SIZE),
            ),
          }}
        >
          {title}
        </span>
      )}{' '}
      {Boolean(description) && (
        <span className={styles.pieMuted()}>{description}</span>
      )}
    </div>
  );
};

/**
 * The labels beside the ring. Each stands in the page to be measured, unseen until it has a place.
 * They are hidden from assistive technology, which reads each slice's own name.
 */
export const Labels = ({
  labels,
  places,
  measure,
  styles,
}: Readonly<{
  labels: readonly Readonly<{
    slice: Slice;
    title: string;
    description: string;
  }>[];
  places: ReadonlyMap<string, LabelPlace | null>;
  measure: (element: HTMLElement | null) => (() => void) | undefined;
  styles: Styles;
}>) => (
  <div aria-hidden>
    {labels.map(({ slice, title, description }) => {
      const { key } = slice.segment;
      const place = places.get(key);
      return (
        <div
          key={key}
          ref={measure}
          data-segment={key}
          className={styles.pieLabel()}
          style={place ?? { left: 0, top: 0, visibility: 'hidden' }}
        >
          {title !== '' && (
            <div className={styles.pieLabelTitle()}>{title}</div>
          )}
          {description !== '' && (
            <div className={styles.pieMuted()}>{description}</div>
          )}
        </div>
      );
    })}
  </div>
);
