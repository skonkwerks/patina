'use client';

import { DIMMED } from '../cartesianchart/marks.js';
import { barOf, barPaths } from './bars.js';
import type { TimelineGeometry } from './geometry.js';
import { isQuiet, type RowModel } from './model.js';
import type { Band } from './stops.js';
import type { TimelineStyles } from './styles.js';
import type { TimelineChartTooltip } from './types.js';
import type { TimelineWriter } from './writer.js';

const OPEN_DASH = '3 2';

export type MarksProps = Readonly<{
  geometry: TimelineGeometry;
  rowHeight: number;
  /** The series pointed at in the legend, beside which the others give way. */
  highlighted: string | undefined;
  /** Whether each stop has a name of its own, for a screen reader that reads through the plot. */
  isNamed: boolean;
  options: TimelineChartTooltip | undefined;
  writer: TimelineWriter;
  styles: TimelineStyles;
}>;

const RowBar = ({
  row,
  top,
  geometry,
  rowHeight,
  styles,
}: Pick<MarksProps, 'geometry' | 'rowHeight' | 'styles'> &
  Readonly<{ row: RowModel; top: number }>) => {
  const bar = barOf(row, geometry, rowHeight);
  if (bar === undefined) {
    return null;
  }
  const { color } = row.series;
  const { fill, edge } = barPaths(bar, top);
  const tone = row.isOpen ? undefined : row.data.status?.tone;
  return (
    <>
      <path
        d={fill}
        fill={color}
        fillOpacity={0.35}
        className={styles.barFill()}
      />
      <path
        d={edge}
        fill='none'
        stroke={color}
        strokeDasharray={row.isOpen ? OPEN_DASH : undefined}
        className={styles.barEdge()}
      />
      {tone !== undefined && bar.endX !== undefined && (
        <rect
          data-status={tone}
          x={bar.endX === bar.left ? bar.left : bar.right - 2}
          y={top + bar.top}
          width={2}
          height={bar.height}
          fill={`var(--patina-clr-${tone})`}
          className={styles.shape()}
        />
      )}
    </>
  );
};

/** A line down a row in the text's color, edged in the layer's, so it stands clear of any bar. */
const Mark = ({
  x,
  top,
  foot,
  width,
  dash,
  styles,
}: Readonly<{
  x: number;
  top: number;
  foot: number;
  width: number;
  dash?: string;
  styles: TimelineStyles;
}>) => (
  <>
    <path
      d={`M${String(x)},${String(top)}V${String(foot)}`}
      strokeWidth={width + 2}
      className={styles.clear()}
    />
    <path
      d={`M${String(x)},${String(top)}V${String(foot)}`}
      strokeWidth={width}
      strokeDasharray={dash}
      className={styles.tick()}
    />
  </>
);

const RowMarks = ({
  band,
  row,
  top,
  ...rest
}: MarksProps & Readonly<{ band: Band; row: RowModel; top: number }>) => {
  const { geometry, rowHeight, highlighted, isNamed, options, writer, styles } =
    rest;
  const { x, from, to } = geometry;
  const aim = row.target === undefined ? Number.NaN : row.from + row.target;
  const nameOf = (stop: Band['stops'][number]) =>
    isNamed
      ? {
          role: 'img',
          'aria-roledescription': writer.roleOf(stop.kind),
          'aria-label': writer.stopText(band, stop, options),
        }
      : undefined;
  const span = band.stops.find((stop) => stop.kind === 'span');
  return (
    <g
      data-row={row.id}
      className={isQuiet(row.series) ? styles.quiet() : undefined}
      opacity={
        highlighted === undefined || highlighted === row.series.key ? 1 : DIMMED
      }
    >
      <g {...(span === undefined ? undefined : nameOf(span))}>
        <RowBar
          row={row}
          top={top}
          geometry={geometry}
          rowHeight={rowHeight}
          styles={styles}
        />
        {/* The row's whole place, which a row without a bar has too. */}
        <rect y={top} width={geometry.width} height={rowHeight} fill='none' />
      </g>
      <g className={styles.ink()}>
        {aim >= from && aim <= to && (
          <Mark
            x={x.at(aim)}
            top={top}
            foot={top + rowHeight}
            width={1}
            dash='4 3'
            styles={styles}
          />
        )}
        {band.stops.map(
          (stop) =>
            stop.kind !== 'span' && (
              <g key={stop.key} {...nameOf(stop)}>
                {stop.marks.map((mark) => (
                  <Mark
                    key={mark.key}
                    x={x.at(mark.at)}
                    top={top + rowHeight / 4}
                    foot={top + (rowHeight * 3) / 4}
                    width={2}
                    styles={styles}
                  />
                ))}
              </g>
            ),
        )}
      </g>
    </g>
  );
};

/** Every row's bar, its steps and its target. */
export const Spans = (props: MarksProps) => {
  const { geometry, rowHeight } = props;
  let index = -1;
  return geometry.bands.map((band) => {
    if (band.row === undefined) {
      return null;
    }
    index += 1;
    return (
      <RowMarks
        key={band.row.id}
        {...props}
        band={band}
        row={band.row}
        top={index * rowHeight}
      />
    );
  });
};
