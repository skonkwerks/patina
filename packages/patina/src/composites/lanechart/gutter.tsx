'use client';

import type { LanesAt, LaneWriter } from './at.js';
import type { LaneGeometry } from './geometry.js';
import { LaneSeriesKey } from './key.js';
import type { LaneModel } from './model.js';
import type { LaneStyles } from './styles.js';

/** The least heights of a lane that hold two lines of text, and three, in pixels. */
const TWO_LINES = 32;
const THREE_LINES = 48;

type GutterProps = Readonly<{
  lanes: readonly LaneModel[];
  geometry: LaneGeometry;
  /** What each lane holds at the cursor; none without one. */
  atCursor: LanesAt | undefined;
  /** Each lane's widest value, written, which the column keeps room for. */
  widest: ReadonlyMap<LaneModel, string>;
  writer: LaneWriter;
  styles: LaneStyles;
}>;

/**
 * The lanes' names beside the plot, each level with its lane, with its value at the cursor. It is a
 * list outside the plot, so a screen reader reads it as the page's own text. As a lane gets lower
 * its text gives way: a name on one line, then no description.
 */
export const Gutter = ({
  lanes,
  geometry,
  atCursor,
  widest,
  writer,
  styles,
}: GutterProps) => {
  const { laneHeight, places } = geometry;
  return (
    <div className={styles.gutter()}>
      {lanes.map((lane) => (
        <div key={lane.order} aria-hidden className={styles.gutterSizer()}>
          <span className={styles.laneMark()} />
          <span className={styles.laneName()}>{lane.name}</span>
          <span className={styles.laneValue()}>{widest.get(lane)}</span>
        </div>
      ))}
      <ul>
        {lanes.map((lane) => {
          const value = atCursor?.lanes.find(({ model }) => model === lane);
          return (
            <li
              key={lane.order}
              className={styles.lane()}
              style={{ top: places.get(lane)?.top, height: laneHeight }}
            >
              <div className={styles.laneLine()}>
                <LaneSeriesKey
                  series={lane}
                  className={styles.laneMark()}
                  styles={styles}
                />
                <span
                  className={styles.laneName({
                    isTall: laneHeight >= THREE_LINES,
                  })}
                >
                  {lane.name}
                </span>{' '}
                {value !== undefined && (
                  <span className={styles.laneValue()}>
                    {writer.value(value.item)}
                  </span>
                )}
              </div>
              {lane.source.description !== undefined &&
                laneHeight >= TWO_LINES && (
                  <div className={styles.laneDescription()}>
                    {lane.source.description}
                  </div>
                )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
