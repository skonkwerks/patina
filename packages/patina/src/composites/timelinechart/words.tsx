'use client';

import type { ReactNode } from 'react';

import { TimelineSeriesKey } from './key.js';
import type { Band, Stop } from './stops.js';
import type { TimelineStyles } from './styles.js';
import type { TimelineChartTooltip } from './types.js';
import { forApp, type TimelineWriter } from './writer.js';

/**
 * What a tooltip says of a stop: the row's name, or the time of events, or the app's own `header`;
 * a line for each step or event there and for each fact of the row, or the app's `details` or
 * `body`; and the app's `footer`.
 */
export const StopTooltipContent = ({
  band,
  stop,
  options,
  writer,
  styles,
  headerId,
  close,
}: Readonly<{
  band: Band;
  stop: Stop;
  options: TimelineChartTooltip | undefined;
  writer: TimelineWriter;
  styles: TimelineStyles;
  /** The heading's id, which names the pinned tooltip's dialog. */
  headerId?: string;
  /** The pinned tooltip's close button, beside the heading. */
  close?: ReactNode;
}>) => {
  const { title, series, lines } = writer.stopWords(band, stop, options);
  const footer = options?.footer?.(forApp(band, stop));
  return (
    <>
      <div className={styles.tooltipHeader()}>
        <div id={headerId} className={styles.tooltipTitle()}>
          {series !== undefined && (
            <TimelineSeriesKey
              series={series}
              className={styles.titleKey()}
              styles={styles}
            />
          )}
          {title}
        </div>
        {close}
      </div>
      {options?.body ? (
        options.body(forApp(band, stop))
      ) : (
        <div className={styles.tooltipRows()}>
          {lines.map((line) => (
            <div key={line.key} className={styles.line()}>
              <span className={styles.lineName()}>
                {line.series !== undefined && (
                  <TimelineSeriesKey
                    series={line.series}
                    className={styles.titleKey()}
                    styles={styles}
                  />
                )}
                {line.name}
              </span>{' '}
              <span className={styles.tooltipValue()}>{line.value}</span>
            </div>
          ))}
        </div>
      )}
      {footer !== undefined && footer !== null && (
        <div className={styles.tooltipFooter()}>{footer}</div>
      )}
    </>
  );
};
