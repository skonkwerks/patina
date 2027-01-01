'use client';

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
  /** The mark: a vertical line (`pipe`), `dot`, `dash` or `slash`. Defaults to `pipe`. */
  mark?: Mark;
  /** The surface the mark is rendered on, which determines its color. Defaults to `surface`. */
  layer?: Layer;
  /** Additional class names for layout, such as `mx-2`. The mark has no spacing of its own. */
  className?: string;
};

/**
 * A mark between items on one line. It is hidden from assistive technology.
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
