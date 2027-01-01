'use client';

import type { Messages } from '../../internal/messages.js';
import { useLabelSizes } from '../piechart/labelsizes.js';
import type { LaneGeometry } from './geometry.js';
import type { LaneStyles } from './styles.js';

type MomentsProps = Readonly<{
  geometry: LaneGeometry;
  /** The time chosen, in view, and the one looked at. */
  cursor: number | undefined;
  crosshair: number | undefined;
  now: number | undefined;
  formatX: (x: number) => string;
  words: Messages['laneChart'];
  styles: LaneStyles;
}>;

/**
 * The times marked across every lane: the present, dashed; the crosshair, quiet; and the cursor,
 * whose label stands in the band over the first lane. A label stays inside the plot, and the
 * cursor's stands in the place of the present's where the two would meet.
 */
export const Moments = ({
  geometry,
  cursor,
  crosshair,
  now,
  formatX,
  words,
  styles,
}: MomentsProps) => {
  const [measure, sizes] = useLabelSizes();
  const { x, width, height, top, from, to } = geometry;
  const nowInView =
    now !== undefined && now >= from && now <= to ? now : undefined;
  /** A label's stretch of the band; none before it is measured. */
  const placeOf = (key: string, time: number | undefined) => {
    const size = sizes.get(key);
    if (time === undefined || size === undefined) {
      return undefined;
    }
    const left = Math.max(
      0,
      Math.min(x.at(time) - size.width / 2, width - size.width),
    );
    return { left, right: left + size.width };
  };
  const cursorPlace = placeOf('cursor', cursor);
  const nowPlace = placeOf('now', nowInView);
  const isNowCovered =
    cursorPlace !== undefined &&
    nowPlace !== undefined &&
    cursorPlace.left < nowPlace.right &&
    nowPlace.left < cursorPlace.right;
  const line = (time: number, isWhole: boolean) => ({
    x1: x.at(time),
    x2: x.at(time),
    y1: isWhole ? top - 4 : top,
    y2: height,
  });
  return (
    <>
      <svg
        aria-hidden
        width={width}
        height={height}
        className={styles.moments()}
      >
        {nowInView !== undefined && (
          <line
            data-now
            {...line(nowInView, false)}
            strokeDasharray='3 3'
            className={styles.crosshairLine()}
          />
        )}
        {crosshair !== undefined && crosshair !== cursor && (
          <line
            data-crosshair
            {...line(crosshair, false)}
            className={styles.crosshairLine()}
          />
        )}
        {cursor !== undefined && (
          <line
            data-cursor
            {...line(cursor, true)}
            strokeWidth={1.5}
            className={styles.cursorLine()}
          />
        )}
      </svg>
      {nowInView !== undefined && (
        <span
          ref={measure}
          aria-hidden
          data-segment='now'
          className={styles.momentLabel({ className: styles.nowLabel() })}
          style={{
            left: nowPlace?.left,
            visibility:
              nowPlace === undefined || isNowCovered ? 'hidden' : undefined,
          }}
        >
          {words.nowText}
        </span>
      )}
      {cursor !== undefined && (
        <span
          ref={measure}
          aria-hidden
          data-segment='cursor'
          className={styles.momentLabel({ className: styles.cursorLabel() })}
          style={{
            left: cursorPlace?.left,
            visibility: cursorPlace === undefined ? 'hidden' : undefined,
          }}
        >
          {formatX(cursor)}
        </span>
      )}
    </>
  );
};
