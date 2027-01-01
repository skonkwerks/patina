'use client';

import { type ReactNode, useId } from 'react';

import { SubItems } from '../cartesianchart/subitems.js';
import { wordsOf } from '../cartesianchart/wordsof.js';
import { forApp, type LanesAt, type LaneWriter } from './at.js';
import { LaneSeriesKey } from './key.js';
import type { LaneStyles } from './styles.js';
import type { LaneChartTooltip } from './types.js';

type WordsProps = Readonly<{
  at: LanesAt;
  options: LaneChartTooltip | undefined;
  formatX: (x: number) => string;
  writer: LaneWriter;
  styles: LaneStyles;
}>;

/**
 * What a tooltip says at a time: the time (or the app's `header`), a row for each lane shown, a
 * line for each flow, interval and marker there, and the app's `footer`.
 */
export const LaneTooltipContent = ({
  at,
  options,
  formatX,
  writer,
  styles,
  partsLabel,
  headerId,
  close,
}: WordsProps &
  Readonly<{
    partsLabel: string;
    /** The heading's id, which names the pinned tooltip's dialog. */
    headerId?: string;
    /** The pinned tooltip's close button, beside the heading. */
    close?: ReactNode;
  }>) => {
  const id = useId();
  const app = forApp(at);
  const footer = options?.footer?.(app);
  return (
    <>
      <div className={styles.tooltipHeader()}>
        <div id={headerId} className={styles.tooltipTitle()}>
          {options?.header ? options.header(app) : formatX(at.x)}
        </div>
        {close}
      </div>
      {options?.body ? (
        options.body(app)
      ) : (
        <div className={styles.tooltipRows()}>
          {at.lanes.map(({ key, model, item }, index) => {
            const nameId = `${id}-${String(index)}`;
            const point = options?.point?.({ item });
            return (
              <div key={`lane-${key}`} className={styles.tooltipRow()}>
                <LaneSeriesKey
                  series={model}
                  className={styles.tooltipKey()}
                  styles={styles}
                />
                <span id={nameId} className={styles.tooltipName()}>
                  {point?.key ?? writer.laneTitle(model)}
                </span>{' '}
                <span className={styles.tooltipValue()}>
                  {point?.value ?? writer.value(item)}
                </span>
                {point?.description !== undefined && (
                  <>
                    {' '}
                    <span className={styles.tooltipDescription()}>
                      {point.description}
                    </span>
                  </>
                )}
                {point?.subItems !== undefined && point.subItems.length > 0 && (
                  <SubItems
                    items={point.subItems}
                    isExpandable={point.isExpandable ?? false}
                    label={partsLabel}
                    nameId={nameId}
                    styles={styles}
                  />
                )}
              </div>
            );
          })}
          {writer.events(at).map(({ key, model, text }) => (
            <div key={key} className={styles.tooltipRow()}>
              <LaneSeriesKey
                series={model}
                className={styles.tooltipKey()}
                styles={styles}
              />
              <span className={styles.tooltipEvent()}>{text}</span>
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
 * The live readout: the tooltip's words once the cursor or the crosshair has moved from the
 * keyboard or by a press, for a screen reader. It is words alone, the app's own where it gives them
 * as text. The region stands from the first render, and each change says the whole of it.
 */
export const LaneReadout = ({
  at,
  text,
  options,
  formatX,
  writer,
  styles,
}: Omit<WordsProps, 'at'> &
  Readonly<{
    at: LanesAt | undefined;
    /** What it says in place of the values, while a range is chosen to zoom into. */
    text: string | undefined;
  }>) => (
  <div aria-live='polite' aria-atomic='true' className={styles.live()}>
    {at !== undefined && text !== undefined && <p>{text}</p>}
    {at !== undefined && text === undefined && (
      <>
        <p>{wordsOf(options?.header?.(forApp(at))) ?? formatX(at.x)}</p>
        {at.lanes.map(({ key, model, item }) => {
          const point = options?.point?.({ item });
          const description = wordsOf(point?.description);
          return (
            <p key={`lane-${key}`}>
              {wordsOf(point?.key) ?? writer.laneTitle(model)}{' '}
              {wordsOf(point?.value) ?? writer.value(item)}
              {description !== undefined && ` ${description}`}
              {point?.subItems?.map(
                (part) =>
                  ` ${wordsOf(part.key) ?? ''} ${wordsOf(part.value) ?? ''}`,
              )}
            </p>
          );
        })}
        {writer.events(at).map(({ key, text: event }) => (
          <p key={key}>{event}</p>
        ))}
      </>
    )}
  </div>
);
