'use client';

import { useCallback, useEffect, useMemo } from 'react';
import { useLocale } from 'react-aria-components';

import { numberValueFormat } from '../../internal/chart/format.js';
import { warnInDevelopment } from '../../internal/devwarning.js';
import { useMessages } from '../../internal/messages.js';
import { useVisibility } from '../cartesianchart/visibility.js';
import type { ZoomSpan } from '../cartesianchart/zoomspan.js';
import { lanesAt, laneWriter } from './at.js';
import { widestValues } from './formatters.js';
import { laneGeometry } from './geometry.js';
import {
  type LaneModel,
  type Shown,
  shownOf,
  toLaneModels,
  toMax,
  valueAt,
} from './model.js';
import type { LaneChartProps } from './types.js';

/** The app's series as the chart's own, which of them show, and a warning of what is amiss. */
export const useLaneSeries = ({
  series,
  now,
  yAxis,
  visibleSeries,
  onVisibleSeriesChange,
  isLaneHeightUnused,
}: Pick<
  LaneChartProps,
  'series' | 'now' | 'yAxis' | 'visibleSeries' | 'onVisibleSeriesChange'
> &
  Readonly<{
    /** Whether the app gives a lane's height that the plot's own overrules. */
    isLaneHeightUnused: boolean;
  }>) => {
  const least = yAxis?.min ?? 0;
  const { models, warnings } = useMemo(
    () => toLaneModels(series, now, least),
    [series, now, least],
  );
  const warning = [
    ...warnings,
    ...(isLaneHeightUnused
      ? [
          'LaneChart: `laneHeight` has no effect with `chartHeight` or `isFullHeight`.',
        ]
      : []),
  ].join('\n');
  useEffect(() => {
    if (warning !== '') {
      warnInDevelopment(warning);
    }
  }, [warning]);
  const keys = useMemo(
    () => [...new Set(models.map((model) => model.key))],
    [models],
  );
  const { visible, show, toggle } = useVisibility(
    keys,
    visibleSeries,
    onVisibleSeriesChange,
  );
  const shown = useMemo(() => shownOf(models, visible), [models, visible]);
  return { models, visible, show, toggle, shown };
};

/** The lanes' measurements, and how what they show at a time is found and written. */
export const useLaneLayout = ({
  shown,
  xAxis,
  yAxis,
  now,
  zoom,
  width,
  height,
  isRightToLeft,
}: Pick<LaneChartProps, 'xAxis' | 'yAxis' | 'now'> &
  Readonly<{
    shown: Shown;
    zoom: ZoomSpan | undefined;
    width: number;
    height: number;
    isRightToLeft: boolean;
  }>) => {
  const { locale } = useLocale();
  const messages = useMessages();
  const words = messages.laneChart;
  const { noValueText } = messages.chart;
  const sharedMax = useMemo(() => toMax(yAxis?.max), [yAxis?.max]);
  const geometry = useMemo(
    () =>
      laneGeometry({
        shown,
        xAxis,
        yAxis,
        now,
        zoom,
        width,
        height,
        isRightToLeft,
      }),
    [shown, xAxis, yAxis, now, zoom, width, height, isRightToLeft],
  );
  const format = useMemo(
    () => yAxis?.valueFormatter ?? numberValueFormat(locale),
    [yAxis?.valueFormatter, locale],
  );
  const writer = useMemo(
    () =>
      laneWriter({ shown, yTitle: yAxis?.title, format, words, noValueText }),
    [shown, yAxis?.title, format, words, noValueText],
  );
  const widest = useMemo(
    () => widestValues(shown.lanes, sharedMax, format, writer),
    [shown.lanes, sharedMax, format, writer],
  );
  const maxAt = (lane: LaneModel, x: number) =>
    valueAt(lane.max ?? sharedMax ?? [], x) ?? undefined;
  const moreText = useCallback(
    (count: number) =>
      words.moreIntervalsText(numberValueFormat(locale)(count)),
    [words, locale],
  );
  return {
    geometry,
    writer,
    widest,
    valuesAt: (x: number) => lanesAt(shown, x, maxAt),
    moreText,
  };
};
