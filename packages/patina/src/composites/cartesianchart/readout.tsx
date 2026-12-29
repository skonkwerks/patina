import type { ReactNode } from 'react';

import type { cartesianChartStyles } from './styles.js';
import type { CartesianChartTooltip } from './types.js';
import {
  type ValueFormats,
  type ValueRow,
  type ValueWords,
  writtenDetail,
  writtenValue,
} from './values.js';

type ReadoutProps = Readonly<{
  /** The x the keyboard moved the crosshair to, whose values it says; none before a move. */
  x: number | undefined;
  rows: readonly ValueRow[];
  /** What it says in place of the values, while the reader chooses a range to zoom into. */
  text?: string | undefined;
  options: CartesianChartTooltip | undefined;
  formats: ValueFormats;
  words: ValueWords;
  styles: ReturnType<typeof cartesianChartStyles>;
}>;

/** What the app wrote, where it wrote plain words; anything else may hold a control. */
const wordsOf = (node: ReactNode) =>
  typeof node === 'string' || typeof node === 'number'
    ? String(node)
    : undefined;

/**
 * The live readout: the tooltip's words after each move of the crosshair from the keyboard, for a
 * screen reader. It is words alone: the heading and each row's name and value, the app's own
 * where it gives them as text, the chart's where it gives anything else, so nothing in it takes
 * the focus unseen. The region stands from the first render, so each change to it is heard, and
 * it is atomic, so each change says the whole readout, the names with their values.
 */
export const Readout = ({
  x,
  rows,
  text,
  options,
  formats,
  words,
  styles,
}: ReadoutProps) => {
  const items = rows.map((row) => row.item);
  return (
    <div aria-live='polite' aria-atomic='true' className={styles.live()}>
      {text !== undefined && <p>{text}</p>}
      {text === undefined && x !== undefined && (
        <>
          <p>{wordsOf(options?.header?.({ x, items })) ?? formats.xFull(x)}</p>
          {rows.map(({ key, item, model }) => {
            const point = options?.point?.({ item });
            const description =
              wordsOf(point?.description) ??
              writtenDetail(item, formats, words);
            return (
              <p key={key}>
                {wordsOf(point?.key) ?? model.name}{' '}
                {wordsOf(point?.value) ?? writtenValue(item, formats, words)}
                {description !== undefined && ` ${description}`}
                {point?.subItems?.map(
                  (part) =>
                    ` ${wordsOf(part.key) ?? ''} ${wordsOf(part.value) ?? ''}`,
                )}
              </p>
            );
          })}
        </>
      )}
    </div>
  );
};
