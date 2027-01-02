'use client';

import { useLocale } from 'react-aria-components';

import type { Messages } from '../../internal/messages.js';
import type { ColorScale, ColorStep } from './colors.js';
import type { HeatmapStyles } from './styles.js';

/** How near an end of the bar the midpoint's label would meet the end's, as a share of the bar. */
const NEAR_END = 0.25;

type ScaleKeyProps = Readonly<{
  scale: ColorScale;
  /** Whether a cell has no data, which the legend then explains. */
  hasMissing: boolean;
  /** The value of the cell pointed at, marked on the bar or at its step. */
  value: number | null | undefined;
  title: string;
  format: (value: number) => string;
  messages: Pick<
    Messages['chart'],
    'legendLabel' | 'noValueText' | 'rangeText'
  >;
  words: Messages['heatmapChart'];
  styles: HeatmapStyles;
}>;

const isIn = ({ from, to }: ColorStep, value: number | null | undefined) =>
  typeof value === 'number' &&
  (from === undefined || value >= from) &&
  (to === undefined || value < to);

const ScaleBar = ({
  scale,
  value,
  format,
  styles,
}: Pick<ScaleKeyProps, 'scale' | 'value' | 'format' | 'styles'>) => {
  const { direction } = useLocale();
  const { min, max, midpoint, turns, colorOf } = scale;
  const isRightToLeft = direction === 'rtl';
  const shareOf = (at: number) =>
    max > min ? Math.min(Math.max((at - min) / (max - min), 0), 1) : 1;
  const leftOf = (at: number) => {
    const share = shareOf(at);
    return `${String((isRightToLeft ? 1 - share : share) * 100)}%`;
  };
  const middle = midpoint === undefined ? [] : [midpoint];
  const stops = [min, ...turns, max].map(
    (at) => `${colorOf(at)} ${String(shareOf(at) * 100)}%`,
  );
  return (
    <div className={styles.keyScale()}>
      <div
        className={styles.keyBar()}
        style={{
          background:
            max > min
              ? `linear-gradient(in oklab to ${isRightToLeft ? 'left' : 'right'}, ${stops.join(', ')})`
              : colorOf(max),
        }}
      >
        {typeof value === 'number' && (
          <span className={styles.keyMark()} style={{ left: leftOf(value) }} />
        )}
      </div>
      <div className={styles.keyEnds()}>
        {max > min && <span>{format(min)}</span>}
        {middle
          .filter((at) => {
            const share = shareOf(at);
            return share > NEAR_END && share < 1 - NEAR_END;
          })
          .map((at) => (
            <span
              key={at}
              className={styles.keyMiddle()}
              style={{ left: leftOf(at) }}
            >
              {format(at)}
            </span>
          ))}
        <span>{format(max)}</span>
      </div>
    </div>
  );
};

/**
 * What the colors stand for: a bar from the lowest value to the highest, with the value pointed at
 * marked on it, or each step with its range; then the mark of a cell without data, where there is one.
 */
export const ScaleKey = ({
  scale,
  hasMissing,
  value,
  title,
  format,
  messages,
  words,
  styles,
}: ScaleKeyProps) => {
  const rangeOf = ({ from, to }: ColorStep) => {
    if (from === undefined) {
      return to === undefined ? '' : words.belowText(format(to));
    }
    return to === undefined
      ? words.atLeastText(format(from))
      : messages.rangeText(format(from), format(to));
  };
  return (
    <div
      role='group'
      aria-label={`${messages.legendLabel}: ${title}`}
      className={styles.key()}
    >
      <div aria-hidden className={styles.legendTitle()}>
        {title}
      </div>
      <div className={styles.keyItems()}>
        {scale.steps === undefined ? (
          <ScaleBar
            scale={scale}
            value={value}
            format={format}
            styles={styles}
          />
        ) : (
          scale.steps.map((step) => (
            <div key={String(step.from)} className={styles.keyItem()}>
              <span
                className={styles.keySwatch({
                  className: isIn(step, value) ? 'outline-2' : undefined,
                })}
                style={{ background: step.color }}
              />
              {rangeOf(step)}
            </div>
          ))
        )}
        {hasMissing && (
          <div className={styles.keyItem()}>
            <svg aria-hidden width={12} height={12}>
              <path d='M.5,.5h11v11h-11zl11,11' className={styles.missing()} />
            </svg>
            {messages.noValueText}
          </div>
        )}
      </div>
    </div>
  );
};
