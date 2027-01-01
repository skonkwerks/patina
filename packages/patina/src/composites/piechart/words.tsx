'use client';

import type { ReactNode } from 'react';

import type { Messages } from '../../internal/messages.js';
import { wordsOf } from '../cartesianchart/wordsof.js';
import { type SegmentModel, segmentPropsOf } from './model.js';
import { SegmentMark } from './segmentmark.js';
import type { pieChartStyles } from './styles.js';
import type { PieChartTooltip } from './types.js';

type Styles = ReturnType<typeof pieChartStyles>;

/** What a segment is written with, the same in the tooltip, the readout, the legend and the table. */
export type SegmentWriter = Readonly<{
  value: (segment: SegmentModel) => string;
  /** Its percentage of the segments shown; none for a segment with no value. */
  share: (segment: SegmentModel) => string | undefined;
  total: number;
  words: Messages['pieChart'];
}>;

type SegmentWordsProps = Readonly<{
  segment: SegmentModel;
  options: PieChartTooltip | undefined;
  writer: SegmentWriter;
  styles: Styles;
}>;

const detailsOf = ({ segment, options, writer }: SegmentWordsProps) =>
  (
    options?.details?.(segmentPropsOf(segment, writer.total)) ?? [
      { key: writer.words.valueLabel, value: writer.value(segment) },
      { key: writer.words.percentageLabel, value: writer.share(segment) },
    ]
  ).map((detail, index) => ({ ...detail, id: String(index) }));

/**
 * What a segment's tooltip says, the one that follows and the pinned one alike: its color and name,
 * its value and its percentage, each part the app's own where it gives one.
 */
export const TooltipWords = ({
  headerId,
  close,
  ...words
}: SegmentWordsProps & Readonly<{ headerId?: string; close?: ReactNode }>) => {
  const { segment, options, writer, styles } = words;
  const props = segmentPropsOf(segment, writer.total);
  const footer = options?.footer?.(props);
  return (
    <>
      <div className={styles.tooltipHeader()}>
        <div id={headerId} className={styles.tooltipTitle()}>
          {options?.header ? (
            options.header(props)
          ) : (
            <span className={styles.segmentName()}>
              <SegmentMark
                color={segment.color}
                className={styles.legendKey()}
              />
              <span className={styles.tooltipName()}>{segment.name}</span>
            </span>
          )}
        </div>
        {close}
      </div>
      {options?.body ? (
        options.body(props)
      ) : (
        <div className={styles.details()}>
          {detailsOf(words).map(({ id, key, value }) => (
            <div key={id} className={styles.detail()}>
              <span className={styles.detailKey()}>{key}</span>{' '}
              <span className={styles.tooltipValue()}>{value}</span>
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

/**
 * The live readout: the tooltip's words after each move from the keyboard, for a screen reader, the
 * app's own where it gives them as text and the chart's where it gives anything else. The region
 * stands from the first render, so each change to it is heard, and is said whole.
 */
export const SegmentReadout = ({
  segment,
  ...rest
}: Omit<SegmentWordsProps, 'segment'> &
  Readonly<{ segment: SegmentModel | undefined }>) => {
  const { options, writer, styles } = rest;
  const said = (() => {
    if (segment === undefined) {
      return [];
    }
    const props = segmentPropsOf(segment, writer.total);
    const body = wordsOf(options?.body?.(props));
    return [
      wordsOf(options?.header?.(props)) ?? segment.name,
      ...(body === undefined
        ? detailsOf({ segment, ...rest }).map(({ key, value }) =>
            [wordsOf(key), wordsOf(value)].filter(Boolean).join(' '),
          )
        : [body]),
      wordsOf(options?.footer?.(props)) ?? '',
    ];
  })();
  return (
    <div aria-live='polite' aria-atomic='true' className={styles.live()}>
      {said.filter(Boolean).join(', ')}
    </div>
  );
};
