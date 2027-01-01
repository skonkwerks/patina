'use client';

import {
  Label,
  Meter as AriaMeter,
  type MeterProps as AriaMeterProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { fieldStyles } from '../../internal/field.js';
import type { StatusTone } from '../../internal/statustone.js';
import { progressBarStyles } from '../progressbar/index.js';

/**
 * The meter's look: a header row with the label and the value, over the progress bar's track and
 * fill, so every bar in the package is drawn alike. The fill takes the tone's color.
 */
export const meterStyles = tv({
  extend: progressBarStyles,
  slots: {
    root: 'flex min-w-0 flex-col gap-1.5',
    header: 'flex items-baseline justify-between gap-2',
    value: 'text-surface-foreground-muted ms-auto text-sm tabular-nums',
    fill: 'transition-[width] motion-reduce:transition-none',
  },
  variants: {
    // A tone colors the fill only; the value beside the label keeps the surface's muted text color.
    tone: {
      neutral: { fill: 'bg-surface-foreground-muted' },
      info: { fill: 'bg-info' },
      success: { fill: 'bg-success' },
      warning: { fill: 'bg-warning' },
      error: { fill: 'bg-error' },
    },
  },
});

export type MeterProps = Omit<
  AriaMeterProps,
  'children' | 'className' | 'aria-label'
> & {
  /**
   * The status that determines the color. State the meaning of `warning` and `error` in text too,
   * such as in `valueLabel`.
   */
  tone: StatusTone;
  /** The value between `minValue` and `maxValue`, which default to 0 and 100. */
  value: number;
  /** Additional class names for layout, such as a width. */
  className?: string;
} & (
    | {
        /** The visible label. Either `label` or `aria-label` is required. */
        label: string;
        /** Additional text for the accessible name when the label is not sufficient. */
        'aria-label'?: string;
      }
    | {
        label?: undefined;
        /** The accessible name of a meter without a visible label. */
        'aria-label': string;
      }
  );

/**
 * A labeled bar that represents a quantity in a known range.
 */
export const Meter = ({ tone, label, className, ...rest }: MeterProps) => {
  const styles = meterStyles({ tone });
  return (
    <AriaMeter {...rest} className={styles.root({ className })}>
      {({ percentage, valueText }) => (
        <>
          <div className={styles.header()}>
            {label && <Label className={fieldStyles().label()}>{label}</Label>}
            {/* The meter's value text is already its `aria-valuetext`, so the visible copy is hidden. */}
            <span aria-hidden className={styles.value()}>
              {valueText}
            </span>
          </div>
          <div className={styles.track()}>
            <div
              className={styles.fill()}
              style={{ width: `${String(percentage)}%` }}
            />
          </div>
        </>
      )}
    </AriaMeter>
  );
};
