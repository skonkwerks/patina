import type { VariantProps } from 'tailwind-variants';

import type { Layer } from '../internal/layer.js';
import { inlineSeparatorStyles } from './styles.js';

type Mark = NonNullable<VariantProps<typeof inlineSeparatorStyles>['mark']>;

/** The character each mark is written with; none for the pipe, a line its style draws. */
const MARKS: Readonly<Record<Mark, string | undefined>> = {
  pipe: undefined,
  dot: '·',
  dash: '–',
  slash: '/',
};

export type InlineSeparatorProps = {
  /** What is drawn: a `pipe` (the default), a thin line a little shorter than the text, a `dot`, a `dash` or a `slash`. */
  mark?: Mark;
  /** The layer it stands on, whose muted text color it takes: `surface` unless given. */
  layer?: Layer;
  /** Layout only, such as the space around it in a line of text (`mx-2`). */
  className?: string;
};

/**
 * A mark between two items on one line: pieces of text, such as a file's name and its date, or
 * controls in a row, such as a rating and a favorite toggle. It takes the size of the text around it
 * and no space beyond its own width: a row's gap sets the space around it, or its `className` in a
 * line of text (`mx-2`). It is decoration, hidden from assistive technology, which reads the items
 * alone. A line between two groups of content, which is announced, is a `Separator`; a whole line of
 * values is an `InlineMetadata`, which draws this between them.
 */
export const InlineSeparator = ({
  mark = 'pipe',
  layer,
  className,
}: InlineSeparatorProps) => (
  <span
    aria-hidden
    className={inlineSeparatorStyles({ mark, layer, className })}
  >
    {MARKS[mark]}
  </span>
);
