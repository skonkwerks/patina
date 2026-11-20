import type { StatusTone } from '../internal/statustone.js';
import { chipLabelStyles, chipStyles } from './styles.js';

export type ChipProps = {
  /** The label: a state or a category, in words. A chip is text only (no icon or logo), and its color never stands without its words. */
  children: string;
  /** What the label means: an outcome (`success`, `warning`, `error`), activity (`info`), or a plain category (`neutral`, the default). */
  tone?: StatusTone;
  /** Layout only, such as a margin. */
  className?: string;
};

/**
 * The small rounded label for a state or a category, wherever one is shown: beside a row's title,
 * in a section header, or beside a field. It is not interactive, and its color always comes with
 * its words, so it reads the same without color. Beside other things in a row it keeps its width,
 * and they give way first. In a space narrower than its words, such as a small tile, it takes the
 * space's width and ends its words with an ellipsis on one line, down to room for one character
 * and the ellipsis (`chipStyles` says how).
 */
export const Chip = ({ children, tone, className }: ChipProps) => (
  <span className={chipStyles({ tone, className })}>
    <span className={chipLabelStyles()}>{children}</span>
  </span>
);
