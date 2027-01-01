'use client';

import type { ReactNode } from 'react';
import {
  Label,
  Meter,
  type MeterProps,
  useLocale,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import type { StatusTone } from '../../internal/statustone.js';

/**
 * The ring's drawn box, written once for the ring and its middle. Tailwind reads the class from
 * this literal. `size-11` is 44px, the same as `RING_SIZE`, so one unit of the SVG's viewBox is one
 * CSS pixel; change the two together.
 */
const RING_BOX = 'size-11';

/** The ring's size and stroke, in the units of the SVG's viewBox (CSS pixels at `RING_BOX`). */
const RING_SIZE = 44;
const RING_STROKE = 4;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const gaugeStyles = tv({
  slots: {
    root: 'relative inline-flex flex-col items-center gap-0.5',
    ring: RING_BOX,
    track: 'stroke-surface-border',
    fill: 'transition-[stroke-dashoffset] motion-reduce:transition-none',
    center: `text-surface-foreground absolute top-0 flex ${RING_BOX} items-center justify-center text-xs font-medium [&>svg]:size-5`,
    label: 'text-surface-foreground-muted text-xs',
  },
  variants: {
    // A tone colors the ring only; the number in it keeps the surface's text color.
    tone: {
      neutral: { fill: 'stroke-surface-foreground-muted' },
      info: { fill: 'stroke-info' },
      success: { fill: 'stroke-success' },
      warning: { fill: 'stroke-warning' },
      error: { fill: 'stroke-error' },
    },
  },
});

// No `formatOptions`: the ring always shows a percentage, so the spoken value is the same one; a
// different spoken value is `valueLabel`.
export type GaugeProps = Omit<
  MeterProps,
  | 'children'
  | 'className'
  | 'value'
  | 'valueLabel'
  | 'aria-label'
  | 'formatOptions'
> & {
  /**
   * The color of the ring. It is not derived from the value, because thresholds are specific to the
   * application. State the meaning of `warning` and `error` in `valueLabel` or adjacent text as well.
   */
  tone: StatusTone;
  /** Content displayed in the center instead of the percentage, such as an icon. Decorative. */
  icon?: ReactNode;
  /** Additional class names for layout, such as margins. */
  className?: string;
} & (
    | {
        /** The visible label below the ring, which is also the accessible name. */
        label: string;
        /**
         * The accessible name. Required without a visible `label`; with one, it is combined with it.
         */
        'aria-label'?: string;
      }
    | {
        label?: undefined;
        /** The accessible name. Required without a visible `label`. */
        'aria-label': string;
      }
  ) &
  (
    | {
        /** The value, between `minValue` and `maxValue`. Without it, an empty ring is displayed. */
        value: number;
        /**
         * The value as text for assistive technology, such as "15.3 of 95.6 GiB". Required without a
         * `value`. Defaults to the percentage.
         */
        valueLabel?: string;
      }
    | {
        /** Omitted when the value is unknown. The ring is empty and displays a dash. */
        value?: undefined;
        /** The text announced when the value is unknown, such as "Not reported". */
        valueLabel: string;
      }
  );

/**
 * Displays a value within a known range as a small ring with the percentage in its center. Wraps
 * React Aria's `Meter`. For progress toward completion, use `ProgressBar`.
 */
export const Gauge = ({
  tone,
  icon,
  label,
  className,
  value,
  valueLabel,
  ...rest
}: GaugeProps) => {
  const { locale } = useLocale();
  const styles = gaugeStyles({ tone });
  return (
    <Meter
      {...rest}
      value={value ?? 0}
      valueLabel={valueLabel}
      className={styles.root({ className })}
    >
      {({ percentage }) => {
        const offset = RING_CIRCUMFERENCE * (1 - percentage / 100);
        return (
          <>
            <svg
              viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
              className={styles.ring()}
              aria-hidden
            >
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                fill='none'
                strokeWidth={RING_STROKE}
                className={styles.track()}
              />
              {value !== undefined && (
                <circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  fill='none'
                  strokeWidth={RING_STROKE}
                  strokeLinecap='round'
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={offset}
                  transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
                  className={styles.fill()}
                />
              )}
            </svg>
            {/* The meter's name and value say what the ring shows, so its middle is decoration. */}
            <span aria-hidden className={styles.center()}>
              {icon ??
                (value === undefined
                  ? '–'
                  : new Intl.NumberFormat(locale, {
                      style: 'percent',
                      maximumFractionDigits: 0,
                    }).format(percentage / 100))}
            </span>
            {label && <Label className={styles.label()}>{label}</Label>}
          </>
        );
      }}
    </Meter>
  );
};
