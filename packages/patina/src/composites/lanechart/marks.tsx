'use client';

import { dashArray } from '../../internal/chart/dash.js';
import { DIMMED, LINE_WIDTH } from '../cartesianchart/marks.js';
import { symbolPath, symbolTurn } from '../cartesianchart/symbols.js';
import { bracketsOf } from './brackets.js';
import type { LaneGeometry, LanePlace } from './geometry.js';
import {
  type IntervalModel,
  isQuiet,
  type LaneModel,
  type MarkerModel,
  type Shown,
  stepAt,
} from './model.js';
import { at } from './place.js';
import type { LaneStyles } from './styles.js';

export type LaneMarksProps = Readonly<{
  shown: Shown;
  geometry: LaneGeometry;
  /** The series the reader points at in the legend, by its key. */
  highlighted: string | undefined;
  styles: LaneStyles;
}>;

/** The fill's opacity, unless the lane gives its own. */
const FILL_OPACITY = 0.3;
/** A bracket's height, and from one row of them to the next. */
const BRACKET = 6;
const BRACKET_PITCH = 7;
/** A marker's mark against the scatter's, whose shapes it takes. */
const MARKER_SCALE = 0.8;

/** A lane's fill and the line along its steps; a gap in both where its value is unknown. */
const lanePaths = (
  lane: LaneModel,
  place: LanePlace,
  { x, from, end }: LaneGeometry,
) => {
  let fill = '';
  let line = '';
  let isOpen = false;
  const first = Math.max(0, stepAt(lane.steps, from));
  for (let index = first; index < lane.steps.length; index += 1) {
    const step = lane.steps[index];
    if (step === undefined || step.x > end) {
      break;
    }
    if (step.y === null) {
      isOpen = false;
      continue;
    }
    const left = at(x.at(Math.max(step.x, from)));
    const right = at(x.at(Math.min(lane.steps[index + 1]?.x ?? end, end)));
    const top = at(place.at(step.y));
    const foot = at(place.foot);
    fill += `M${left},${foot}V${top}H${right}V${foot}Z`;
    line += `${isOpen ? `V${top}` : `M${left},${top}`}H${right}`;
    isOpen = true;
  }
  return { fill, line };
};

export const LaneFills = ({
  shown,
  geometry,
  highlighted,
  styles,
}: LaneMarksProps) =>
  shown.lanes.map((lane) => {
    const place = geometry.places.get(lane);
    if (place === undefined) {
      return null;
    }
    const { fill, line } = lanePaths(lane, place, geometry);
    return (
      <g
        key={lane.order}
        className={isQuiet(lane) ? styles.quiet() : undefined}
        data-lane={lane.key}
        opacity={
          highlighted === undefined || highlighted === lane.key ? 1 : DIMMED
        }
      >
        <path
          d={fill}
          fill={lane.color}
          fillOpacity={lane.source.fillOpacity ?? FILL_OPACITY}
          className={styles.laneFill()}
        />
        <path
          d={line}
          fill='none'
          stroke={lane.color}
          strokeWidth={LINE_WIDTH}
          className={styles.laneStroke()}
        />
      </g>
    );
  });

const isLitWith = (
  model: IntervalModel | MarkerModel,
  highlighted: string | undefined,
) =>
  highlighted === undefined ||
  highlighted === model.key ||
  highlighted === model.lane?.key;

/** The intervals across every lane, behind them: a wash with its edges. */
export const Bands = ({
  shown,
  geometry,
  highlighted,
  styles,
}: LaneMarksProps) =>
  shown.intervals
    .filter((model) => model.lane === undefined)
    .map((model) => (
      <g
        key={model.key}
        data-band={model.key}
        className={isQuiet(model) ? styles.quiet() : undefined}
        opacity={isLitWith(model, highlighted) ? 1 : DIMMED}
      >
        {bandsOf(model, geometry).map(({ key, left, width, edges }) => (
          <g key={key}>
            <rect
              x={left}
              y={geometry.top}
              width={width}
              height={geometry.height - geometry.top}
              fill={model.color}
              fillOpacity={0.1}
              className={styles.laneFill()}
            />
            <path
              d={edges
                .map(
                  (edge) =>
                    `M${at(edge)},${at(geometry.top)}V${at(geometry.height)}`,
                )
                .join('')}
              stroke={model.color}
              strokeDasharray={dashArray(model.dash, 1)}
              className={styles.laneStroke()}
            />
          </g>
        ))}
      </g>
    ));

const bandsOf = (model: IntervalModel, { x, from, to, end }: LaneGeometry) =>
  model.intervals.flatMap((datum, index) => {
    const stop = Math.min(datum.end ?? end, end);
    if (stop < from || datum.start > to) {
      return [];
    }
    const [a, b] = [x.at(Math.max(datum.start, from)), x.at(stop)];
    return [
      {
        key: index,
        left: Math.min(a, b),
        width: Math.abs(b - a),
        edges: [
          ...(datum.start >= from ? [a] : []),
          ...(datum.end !== undefined && datum.end <= end ? [b] : []),
        ],
      },
    ];
  });

/** Each lane's own intervals, as brackets along its top. */
export const Brackets = ({
  shown,
  geometry,
  highlighted,
  moreText,
  styles,
}: LaneMarksProps & Readonly<{ moreText: (count: number) => string }>) =>
  shown.lanes.flatMap((lane) => {
    const place = geometry.places.get(lane);
    const own = shown.intervals.filter((model) => model.lane === lane);
    if (place === undefined || own.length === 0) {
      return [];
    }
    return bracketsOf(own, geometry).map((bracket) => {
      const top = place.top + 2 + bracket.row * BRACKET_PITCH;
      const foot = at(top + BRACKET);
      const [a, b] = [geometry.x.at(bracket.from), geometry.x.at(bracket.to)];
      return (
        <g
          key={bracket.key}
          data-interval={bracket.key}
          className={isQuiet(bracket.series) ? styles.quiet() : undefined}
          opacity={isLitWith(bracket.series, highlighted) ? 1 : DIMMED}
        >
          <path
            d={`M${at(a)},${bracket.hasStart ? `${foot}V` : ''}${at(top)}H${at(b)}${bracket.hasEnd ? `V${foot}` : ''}`}
            fill='none'
            stroke={bracket.series.color}
            strokeWidth={1.5}
            strokeDasharray={dashArray(bracket.series.dash, 1)}
            className={styles.laneStroke()}
          />
          {bracket.more > 0 && (
            <text
              x={Math.max(a, b) - 2}
              y={top + BRACKET + 4}
              textAnchor='end'
              direction='ltr'
              className={styles.laneText()}
            >
              {moreText(bracket.more)}
            </text>
          )}
        </g>
      );
    });
  });

/** The markers: a mark at the top of its lane, or a line across them all with one at its top. */
export const Markers = ({
  shown,
  geometry,
  highlighted,
  styles,
}: LaneMarksProps) =>
  shown.markers.map((model) => {
    const lane = model.lane ?? shown.lanes[0];
    const place = lane === undefined ? undefined : geometry.places.get(lane);
    if (place === undefined) {
      return null;
    }
    return (
      <g
        key={model.key}
        data-markers={model.key}
        className={isQuiet(model) ? styles.quiet() : undefined}
        opacity={isLitWith(model, highlighted) ? 1 : DIMMED}
      >
        {model.markers
          .filter((datum) => datum.x >= geometry.from && datum.x <= geometry.to)
          .map((datum, index) => {
            const x = geometry.x.at(datum.x);
            return (
              <g key={`${String(datum.x)}-${String(index)}`}>
                {model.lane === undefined && (
                  <path
                    d={`M${at(x)},${at(geometry.top)}V${at(geometry.height)}`}
                    stroke={model.color}
                    className={styles.laneStroke()}
                  />
                )}
                <path
                  d={symbolPath(model.symbol)}
                  transform={`translate(${at(x)} ${at(place.top + 7)}) scale(${String(MARKER_SCALE)}) ${symbolTurn(model.symbol)}`}
                  fill={model.color}
                  className={styles.laneShape()}
                />
              </g>
            );
          })}
      </g>
    );
  });
