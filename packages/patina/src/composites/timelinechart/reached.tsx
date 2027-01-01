'use client';

import type { RefObject } from 'react';

import { barOf } from './bars.js';
import type { TimelineGeometry } from './geometry.js';
import type { Band, Stop } from './stops.js';
import type { TimelineStyles } from './styles.js';

/** The ring's size around an event's marker. */
const RING = 18;

/**
 * What marks the stop under the pointer or the focus: an outline around a bar, a line down its row
 * at a step, or at events a line and a ring around each marker. It holds the point the tooltip
 * stands beside.
 */
export const Reached = ({
  band,
  stop,
  geometry,
  top,
  rowHeight,
  at,
  anchorRef,
  styles,
}: Readonly<{
  band: Band;
  stop: Stop;
  geometry: TimelineGeometry;
  /** The top of its row, in the part of the plot that holds it. */
  top: number;
  rowHeight: number;
  /** Where its tooltip stands. */
  at: number;
  anchorRef: RefObject<HTMLDivElement | null>;
  styles: TimelineStyles;
}>) => {
  const bar =
    stop.kind === 'span' && band.row !== undefined
      ? barOf(band.row, geometry, rowHeight)
      : undefined;
  const { x } = geometry;
  return (
    <div aria-hidden data-reached={stop.kind}>
      {bar !== undefined && (
        <div
          className={styles.reached()}
          style={{
            left: bar.left,
            width: bar.right - bar.left,
            top: top + bar.top,
            height: bar.height,
          }}
        />
      )}
      {stop.kind !== 'span' && (
        <div
          className={styles.reachedLine()}
          style={{ left: x.at(stop.at), top, height: rowHeight }}
        />
      )}
      {stop.kind === 'event' &&
        stop.marks.map(
          (mark) =>
            mark.kind === 'event' && (
              <div
                key={mark.key}
                className={styles.reachedMark()}
                style={{
                  left: x.at(mark.at) - RING / 2,
                  top: top + (rowHeight - RING) / 2,
                }}
              />
            ),
        )}
      <div
        ref={anchorRef}
        className={styles.anchor()}
        style={{ left: at, top, height: rowHeight }}
      />
    </div>
  );
};
