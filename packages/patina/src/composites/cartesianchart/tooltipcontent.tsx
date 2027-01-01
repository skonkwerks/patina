'use client';

import { type ReactNode, useId } from 'react';

import { SeriesKey } from './serieskey.js';
import type { cartesianChartStyles } from './styles.js';
import { SubItems } from './subitems.js';
import type { CartesianChartTooltip } from './types.js';
import {
  type ValueFormats,
  type ValueRow,
  type ValueWords,
  writtenDetail,
  writtenValue,
} from './values.js';

/** What a tooltip is written from, the following one's and the pinned one's alike. */
export type TooltipContentProps = Readonly<{
  x: number;
  /** Each series' value at `x`, with the series drawn for it. */
  rows: readonly ValueRow[];
  options: CartesianChartTooltip | undefined;
  formats: ValueFormats;
  words: ValueWords;
  styles: ReturnType<typeof cartesianChartStyles>;
}>;

/**
 * What a tooltip says: the x value as its heading (or the app's `header`), then a row for every
 * series shown, its key, its name and its value, which leads (or the app's `point` for a row, or
 * `body` for them all), and the app's `footer`.
 */
export const TooltipContent = ({
  x,
  rows,
  options,
  formats,
  words,
  styles,
  headerId,
  close,
}: TooltipContentProps &
  Readonly<{
    /** The heading's id, which names the pinned tooltip's dialog. */
    headerId?: string;
    /** The pinned tooltip's close button, beside the heading. */
    close?: ReactNode;
  }>) => {
  const id = useId();
  const items = rows.map((row) => row.item);
  const footer = options?.footer?.({ x, items });
  return (
    <>
      <div className={styles.tooltipHeader()}>
        <div id={headerId} className={styles.tooltipTitle()}>
          {options?.header ? options.header({ x, items }) : formats.xFull(x)}
        </div>
        {close}
      </div>
      {options?.body ? (
        options.body({ x, items })
      ) : (
        <div className={styles.tooltipRows()}>
          {rows.map(({ key, item, model }, index) => {
            const nameId = `${id}-${String(index)}`;
            const point = options?.point?.({ item });
            const description =
              point?.description ?? writtenDetail(item, formats, words);
            return (
              <div key={key} className={styles.tooltipRow()}>
                <SeriesKey series={model} className={styles.tooltipKey()} />
                <span id={nameId} className={styles.tooltipName()}>
                  {point?.key ?? model.name}
                </span>{' '}
                <span className={styles.tooltipValue()}>
                  {point?.value ?? writtenValue(item, formats, words)}
                </span>
                {description !== undefined && (
                  <>
                    {' '}
                    <span className={styles.tooltipDescription()}>
                      {description}
                    </span>
                  </>
                )}
                {point?.subItems !== undefined && point.subItems.length > 0 && (
                  <SubItems
                    items={point.subItems}
                    isExpandable={point.isExpandable ?? false}
                    label={words.partsLabel}
                    nameId={nameId}
                    styles={styles}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
      {footer !== undefined && footer !== null && (
        <div className={styles.tooltipFooter()}>{footer}</div>
      )}
    </>
  );
};
