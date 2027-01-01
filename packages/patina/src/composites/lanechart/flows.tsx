'use client';

import { DIMMED } from '../cartesianchart/marks.js';
import type { LaneGeometry } from './geometry.js';
import type { LaneMarksProps } from './marks.js';
import type { FlowModel } from './model.js';
import { at } from './place.js';

const FLOW_WIDTH = 1.5;
/** Between two flows at one time, and the length of one to a hidden lane, in pixels. */
const FLOW_GAP = 4;
const STUB = 8;
const HEAD = { width: 3.5, height: 5 };

type Arrow = Readonly<{
  key: string;
  x: number;
  start: number;
  end: number;
  label: string | undefined;
  /** The lanes it touches. */
  lanes: readonly string[];
}>;

/** Where each flow in view is drawn: those at one time side by side, one to a hidden lane short. */
const arrowsOf = (
  series: readonly FlowModel[],
  { x, from, to, places }: LaneGeometry,
) => {
  const counts = new Map<number, number>();
  const flows = series.flatMap((model) =>
    model.flows
      .filter(({ datum }) => datum.x >= from && datum.x <= to)
      .map((flow, index) => ({ model, flow, index })),
  );
  for (const { flow } of flows) {
    counts.set(flow.datum.x, (counts.get(flow.datum.x) ?? 0) + 1);
  }
  const drawn = new Map<number, number>();
  const arrows = new Map<FlowModel, Arrow[]>();
  for (const { model, flow, index } of flows) {
    const nth = drawn.get(flow.datum.x) ?? 0;
    drawn.set(flow.datum.x, nth + 1);
    const count = counts.get(flow.datum.x) ?? 1;
    const start = places.get(flow.from)?.middle;
    const end = places.get(flow.to)?.middle;
    // Toward the side a hidden lane has in the order of the series.
    const stub = flow.to.order > flow.from.order ? STUB : -STUB;
    const visible = start ?? end;
    if (visible === undefined) {
      continue;
    }
    const own = arrows.get(model) ?? [];
    arrows.set(model, own);
    own.push({
      key: `${model.key}-${String(index)}`,
      x: x.at(flow.datum.x) + (nth - (count - 1) / 2) * FLOW_GAP,
      start: start ?? visible - stub,
      end: end ?? visible + stub,
      label: flow.datum.label,
      lanes: [flow.from.key, flow.to.key],
    });
  }
  return arrows;
};

/** About how wide a label's letter is, and how high its line, in pixels, to keep labels apart. */
const LETTER = 6.5;
const LINE = 14;

/** The labels that stand clear of each other, the earlier first, beside their arrows. */
const clearLabels = (arrows: readonly Arrow[], width: number) => {
  const placed: { left: number; right: number; y: number }[] = [];
  return arrows.flatMap(({ key, x, start, end, label }) => {
    if (label === undefined) {
      return [];
    }
    const length = label.length * LETTER;
    const isBefore = x + 6 + length > width;
    const left = isBefore ? x - 6 - length : x + 6;
    const y = (start + end) / 2;
    const isClear = placed.every(
      (other) =>
        left > other.right ||
        left + length < other.left ||
        Math.abs(y - other.y) >= LINE,
    );
    if (!isClear) {
      return [];
    }
    placed.push({ left, right: left + length, y });
    return [{ key, label, x: isBefore ? x - 6 : x + 6, y, isBefore }];
  });
};

const flowPaths = (arrows: readonly Arrow[]) => ({
  shafts: arrows
    .map(({ x, start, end }) => {
      const neck = end > start ? end - HEAD.height : end + HEAD.height;
      return `M${at(x)},${at(start)}V${at(neck)}`;
    })
    .join(''),
  heads: arrows
    .map(({ x, start, end }) => {
      const neck = end > start ? end - HEAD.height : end + HEAD.height;
      return `M${at(x - HEAD.width)},${at(neck)}H${at(x + HEAD.width)}L${at(x)},${at(end)}Z`;
    })
    .join(''),
});

/** The flows: an arrow from the middle of one lane to the middle of the other. */
export const Flows = ({
  shown,
  geometry,
  highlighted,
  styles,
}: LaneMarksProps) => {
  const arrows = arrowsOf(shown.flows, geometry);
  const labels = clearLabels([...arrows.values()].flat(), geometry.width);
  return shown.flows.map((model) => {
    const own = arrows.get(model) ?? [];
    const isLit = (arrow: Arrow) =>
      highlighted === undefined ||
      highlighted === model.key ||
      arrow.lanes.includes(highlighted);
    return (
      <g key={model.key} data-flows={model.key}>
        {[true, false].map((lit) => {
          const { shafts, heads } = flowPaths(
            own.filter((arrow) => isLit(arrow) === lit),
          );
          return (
            shafts !== '' && (
              <g key={String(lit)} opacity={lit ? 1 : DIMMED}>
                <path
                  d={shafts}
                  stroke={model.color}
                  strokeWidth={FLOW_WIDTH}
                  className={styles.laneStroke()}
                />
                <path
                  d={heads}
                  fill={model.color}
                  className={styles.laneShape()}
                />
              </g>
            )
          );
        })}
        {labels
          .filter(({ key }) => own.some((arrow) => arrow.key === key))
          .map(({ key, label, x, y, isBefore }) => (
            <text
              key={key}
              x={x}
              y={y}
              dominantBaseline='middle'
              textAnchor={isBefore ? 'end' : 'start'}
              direction='ltr'
              className={styles.laneText()}
            >
              {label}
            </text>
          ))}
      </g>
    );
  });
};
