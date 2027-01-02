'use client';

import type { ReactNode } from 'react';

import { wordsOf } from '../cartesianchart/wordsof.js';
import type { HeatmapStyles } from './styles.js';
import type { HeatmapChartCell, HeatmapChartTooltip } from './types.js';

/** A cell with what is written of it, the same in the tooltip and the readout. */
export type WrittenCell = Readonly<{
  cell: HeatmapChartCell;
  /** Its row and column. */
  name: string;
  value: string;
  /** Its color, or none for a cell without data. */
  color: string | undefined;
}>;

type CellWordsProps = Readonly<{
  written: WrittenCell;
  seriesName: string;
  options: HeatmapChartTooltip | undefined;
  styles: HeatmapStyles;
}>;

/** What a cell's tooltip says, the one that follows and the pinned one alike. */
export const TooltipWords = ({
  written: { cell, name, value, color },
  seriesName,
  options,
  styles,
  headerId,
  close,
}: CellWordsProps & Readonly<{ headerId?: string; close?: ReactNode }>) => {
  const footer = options?.footer?.(cell);
  return (
    <>
      <div className={styles.tooltipHeader()}>
        <div id={headerId} className={styles.tooltipTitle()}>
          {options?.header?.(cell) ?? name}
        </div>
        {close}
      </div>
      {options?.body ? (
        options.body(cell)
      ) : (
        <div className={styles.tooltipRow()}>
          <span
            className={styles.keySwatch({ className: styles.tooltipKey() })}
            style={{ background: color }}
          />
          <span className={styles.tooltipName()}>{seriesName}</span>{' '}
          <span className={styles.tooltipValue()}>{value}</span>
        </div>
      )}
      {footer !== undefined && footer !== null && (
        <div className={styles.tooltipFooter()}>{footer}</div>
      )}
    </>
  );
};

/** The live readout: the tooltip's words after each move from the keyboard, for a screen reader. */
export const CellReadout = ({
  written,
  options,
  styles,
}: Readonly<{
  written: WrittenCell | undefined;
  options: HeatmapChartTooltip | undefined;
  styles: HeatmapStyles;
}>) => {
  const said =
    written === undefined
      ? []
      : [
          wordsOf(options?.header?.(written.cell)) ?? written.name,
          wordsOf(options?.body?.(written.cell)) ?? written.value,
          wordsOf(options?.footer?.(written.cell)),
        ];
  return (
    <div aria-live='polite' aria-atomic='true' className={styles.live()}>
      {said.filter(Boolean).join(', ')}
    </div>
  );
};
