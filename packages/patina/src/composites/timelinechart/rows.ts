'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale } from 'react-aria-components';

import {
  durationFormat,
  timeTickFormat,
  timeToSecondFormat,
} from '../../internal/chart/format.js';
import { warnInDevelopment } from '../../internal/devwarning.js';
import { useMessages } from '../../internal/messages.js';
import { useVisibility } from '../cartesianchart/visibility.js';
import type { ZoomSpan } from '../cartesianchart/zoomspan.js';
import { timelineGeometry } from './geometry.js';
import { toTimelineModel } from './model.js';
import type { TimelineChartProps } from './types.js';
import { timelineWriter } from './writer.js';

/** The series, every row measured, and which of them the chart shows. */
export const useTimelineSeries = ({
  series,
  rowOrder,
  now: givenNow,
  target,
  eventsTitle,
  visibleSeries,
  onVisibleSeriesChange,
}: Pick<
  TimelineChartProps,
  | 'series'
  | 'rowOrder'
  | 'now'
  | 'target'
  | 'eventsTitle'
  | 'visibleSeries'
  | 'onVisibleSeriesChange'
>) => {
  const [firstNow] = useState(() => Date.now());
  const now = givenNow ?? firstNow;
  const model = useMemo(
    () => toTimelineModel({ series, rowOrder, now, target }),
    [series, rowOrder, now, target],
  );
  const hasUntitledTrack =
    eventsTitle === undefined &&
    model.series.some((each) => each.kind !== 'span');
  const warning = [
    ...model.warnings,
    ...(hasUntitledTrack
      ? ['TimelineChart: events and thresholds need an `eventsTitle`.']
      : []),
  ].join('\n');
  useEffect(() => {
    if (warning !== '') {
      warnInDevelopment(warning);
    }
  }, [warning]);
  const keys = useMemo(
    () => [...new Set(model.series.map((each) => each.key))],
    [model],
  );
  const { visible, show, toggle } = useVisibility(
    keys,
    visibleSeries,
    onVisibleSeriesChange,
  );
  const shown = useMemo(
    () => ({
      series: model.series.filter((each) => visible.has(each.key)),
      rows: model.rows.filter((row) => visible.has(row.series.key)),
    }),
    [model, visible],
  );
  return { model, visible, show, toggle, shown };
};

/** The chart's measurements, and how what it shows is written. */
export const useTimelineLayout = ({
  shown,
  xAxis,
  zoom,
  width,
  timeFormatter,
  durationFormatter,
  targetName,
}: Pick<TimelineChartProps, 'xAxis' | 'timeFormatter' | 'durationFormatter'> &
  Readonly<{
    shown: ReturnType<typeof useTimelineSeries>['shown'];
    zoom: ZoomSpan | undefined;
    width: number;
    targetName: string | undefined;
  }>) => {
  const { locale, direction } = useLocale();
  const { chart: shared, timelineChart: words } = useMessages();
  const isRightToLeft = direction === 'rtl';
  const geometry = useMemo(
    () =>
      timelineGeometry({
        shown: shown.series,
        shownRows: shown.rows,
        xAxis,
        zoom,
        width,
        isRightToLeft,
      }),
    [shown, xAxis, zoom, width, isRightToLeft],
  );
  const timeZone = xAxis?.timeZone ?? 'UTC';
  const axisFormatter = xAxis?.valueFormatter;
  const formatTick = useMemo(
    () => axisFormatter ?? timeTickFormat(locale, timeZone, geometry.xTicks),
    [axisFormatter, locale, timeZone, geometry],
  );
  const writer = useMemo(
    () =>
      timelineWriter({
        formatTime:
          timeFormatter ??
          axisFormatter ??
          timeToSecondFormat(locale, timeZone),
        formatDuration: durationFormatter ?? durationFormat(locale),
        targetName,
        words,
        shared,
      }),
    [
      timeFormatter,
      axisFormatter,
      locale,
      timeZone,
      durationFormatter,
      targetName,
      words,
      shared,
    ],
  );
  return { geometry, writer, formatTick, isRightToLeft };
};
