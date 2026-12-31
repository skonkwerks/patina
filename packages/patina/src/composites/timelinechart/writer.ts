import type { ReactNode } from 'react';

import type { Messages } from '../../internal/messages.js';
import { wordsOf } from '../cartesianchart/wordsof.js';
import type { RowModel, TimelineSeriesModel } from './model.js';
import type { Band, Mark, Stop } from './stops.js';
import type {
  TimelineChartTooltip,
  TimelineChartTooltipProps,
} from './types.js';

/** A line of a tooltip: what it is, its value, and the series whose mark stands beside it. */
export type Line = Readonly<{
  key: string;
  name: ReactNode;
  value: ReactNode;
  series?: TimelineSeriesModel;
}>;

/** What a stop says. */
export type StopWords = Readonly<{
  title: ReactNode;
  /** The row's series, whose mark stands beside the title. */
  series: TimelineSeriesModel | undefined;
  lines: readonly Line[];
}>;

/** A stop as the app's tooltip functions receive it. */
export const forApp = (band: Band, stop: Stop): TimelineChartTooltipProps => {
  const { row } = band;
  const marks: readonly Mark[] = stop.kind === 'span' ? [] : stop.marks;
  return {
    stop: stop.kind,
    at: stop.at,
    ...(row === undefined
      ? {
          marks: marks.flatMap(
            (mark): NonNullable<TimelineChartTooltipProps['marks']> =>
              mark.kind === 'event'
                ? [{ series: mark.series.source, event: mark.event }]
                : mark.kind === 'threshold'
                  ? [{ series: mark.series.source }]
                  : [],
          ),
        }
      : {
          span: {
            series: row.series.source,
            data: row.data,
            duration: row.duration,
            isOpen: row.isOpen,
            isOverTarget: row.isOverTarget,
          },
        }),
    ...(stop.kind === 'tick'
      ? {
          ticks: marks.flatMap((mark) =>
            mark.kind === 'tick'
              ? [{ ...mark.tick, tickIndex: mark.tickIndex }]
              : [],
          ),
        }
      : {}),
  };
};

/** How the chart writes what it shows, one way for the rows, the tooltip and the tables. */
export const timelineWriter = ({
  formatTime,
  formatDuration,
  targetName,
  words,
  shared,
}: Readonly<{
  formatTime: (time: number) => string;
  formatDuration: (duration: number) => string;
  targetName: string | undefined;
  words: Messages['timelineChart'];
  shared: Messages['chart'];
}>) => {
  const time = (value: number) =>
    Number.isFinite(value) ? formatTime(value) : shared.noValueText;
  const length = (value: number) =>
    Number.isFinite(value) ? formatDuration(value) : shared.noValueText;
  const rowName = ({ data }: RowModel) =>
    [data.name, data.description].filter(Boolean).join(' ');
  const status = (row: RowModel) =>
    row.isOpen ? undefined : row.data.status?.name;
  const overTarget = (row: RowModel) =>
    row.isOverTarget && row.target !== undefined
      ? words.overTargetText(formatDuration(row.target))
      : undefined;
  const target = (row: RowModel) =>
    row.target === undefined
      ? undefined
      : [formatDuration(row.target), overTarget(row)]
          .filter((text) => text !== undefined)
          .join(', ');
  const end = (row: RowModel) =>
    row.data.end === null ? words.openText : time(row.data.end);
  const duration = (row: RowModel) =>
    row.isOpen && Number.isFinite(row.duration)
      ? words.soFarText(length(row.duration))
      : length(row.duration);
  const afterStart = (row: RowModel, at: number) =>
    Number.isFinite(at - row.data.start)
      ? words.afterStartText(formatDuration(at - row.data.start))
      : shared.noValueText;

  const rowLines = (row: RowModel): readonly Line[] => {
    const [ended, aim] = [status(row), target(row)];
    return [
      {
        key: 'start',
        name: words.startColumnLabel,
        value: time(row.data.start),
      },
      { key: 'end', name: words.endColumnLabel, value: end(row) },
      {
        key: 'duration',
        name: words.durationColumnLabel,
        value: duration(row),
      },
      ...(ended === undefined
        ? []
        : [{ key: 'status', name: words.statusColumnLabel, value: ended }]),
      ...(aim === undefined
        ? []
        : [
            {
              key: 'target',
              name: targetName ?? words.targetLabel,
              value: aim,
            },
          ]),
    ];
  };
  const markLine = (mark: Mark, row: RowModel | undefined): Line => {
    switch (mark.kind) {
      case 'tick':
        return {
          key: mark.key,
          name: mark.tick.name ?? '',
          value: row === undefined ? '' : afterStart(row, mark.at),
        };
      case 'event':
        return {
          key: mark.key,
          name: mark.event.name,
          value: time(mark.at),
          series: mark.series,
        };
      case 'threshold':
        return {
          key: mark.key,
          name: shared.thresholdText(mark.series.name, time(mark.at)),
          value: '',
          series: mark.series,
        };
    }
  };

  /** What a stop says: the app's own heading and lines where it gives them. */
  const stopWords = (
    band: Band,
    stop: Stop,
    options: TimelineChartTooltip | undefined,
  ): StopWords => {
    const { row } = band;
    const app =
      options?.details === undefined && options?.header === undefined
        ? undefined
        : forApp(band, stop);
    const marks = stop.kind === 'span' ? [] : stop.marks;
    return {
      title:
        (app && options?.header?.(app)) ??
        (row === undefined ? time(stop.at) : rowName(row)),
      series: row?.series,
      lines: (app &&
        options?.details?.(app).map(({ key, value }, index) => ({
          key: String(index),
          name: key,
          value,
        }))) ?? [
        ...marks.map((mark) => markLine(mark, row)),
        ...(row === undefined ? [] : rowLines(row)),
      ],
    };
  };
  /** The same as one text, a phrase for each. */
  const stopText = (
    band: Band,
    stop: Stop,
    options: TimelineChartTooltip | undefined,
  ) => {
    const { title, lines } = stopWords(band, stop, options);
    return [
      wordsOf(title) ??
        (band.row === undefined ? time(stop.at) : rowName(band.row)),
      ...lines.map(({ name, value }) =>
        [wordsOf(name), wordsOf(value)].filter(Boolean).join(' '),
      ),
    ].join(', ');
  };
  return {
    time,
    rowName,
    status,
    overTarget,
    target,
    end,
    duration,
    afterStart,
    /** The words in the column of durations. */
    took: (row: RowModel) =>
      row.isOpen ? words.openText : length(row.duration),
    stopWords,
    stopText,
    /** What a screen reader calls a stop, after its words. */
    roleOf: (kind: Stop['kind']) =>
      ({
        span: words.spanRoleDescription,
        tick: words.tickRoleDescription,
        event: words.eventRoleDescription,
      })[kind],
    targetName: targetName ?? words.targetColumnLabel,
  };
};

export type TimelineWriter = ReturnType<typeof timelineWriter>;
