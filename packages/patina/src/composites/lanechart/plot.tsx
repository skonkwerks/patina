'use client';

import { memo, useId } from 'react';

import { Flows } from './flows.js';
import {
  Bands,
  Brackets,
  LaneFills,
  type LaneMarksProps,
  Markers,
} from './marks.js';

const Lanes = ({
  moreText,
  ...marks
}: LaneMarksProps & Readonly<{ moreText: (count: number) => string }>) => {
  const { geometry, styles } = marks;
  const { width, height, top, places, x, xTicks } = geometry;
  const clipId = `${useId().replace(/[^\w-]/g, '')}-clip`;
  return (
    <svg aria-hidden width={width} height={height} className={styles.lanes()}>
      <clipPath id={clipId}>
        <rect x={-1} y={0} width={width + 2} height={height + 1} />
      </clipPath>
      {xTicks.map((tick) => (
        <line
          key={tick}
          x1={Math.round(x.at(tick)) + 0.5}
          x2={Math.round(x.at(tick)) + 0.5}
          y1={top}
          y2={height}
          className={styles.grid()}
        />
      ))}
      {[...places].map(([lane, place]) => (
        <line
          key={lane.order}
          x1={0}
          x2={width}
          y1={Math.round(place.foot) - 0.5}
          y2={Math.round(place.foot) - 0.5}
          className={styles.grid()}
        />
      ))}
      <g clipPath={`url(#${clipId})`}>
        <Bands {...marks} />
        <LaneFills {...marks} />
      </g>
      <Brackets {...marks} moreText={moreText} />
      <Flows {...marks} />
      <Markers {...marks} />
    </svg>
  );
};

/**
 * The lanes and everything on them, apart from the cursor and the crosshair, so moving those draws
 * none of it again. It is hidden from assistive technology: the names beside it, the readout and
 * the table say what it shows.
 */
export const LanePlot = memo(Lanes);
