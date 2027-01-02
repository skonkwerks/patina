'use client';

import { skeletonStyles } from './styles.js';

/** The shape of a `Skeleton`. */
export type SkeletonShape = 'text' | 'box' | 'circle';

type SkeletonTextProps = {
  /**
   * The shape of the placeholder. `text` has the height of the surrounding text. `box` requires a
   * size from `className`. `circle` is 40px wide unless `className` sets a size. Defaults to
   * `text`.
   */
  shape?: 'text';
  /** The number of lines of a `text` skeleton. Defaults to 1. */
  lines?: number;
};

type SkeletonBlockProps = { shape: 'box' | 'circle'; lines?: undefined };

export type SkeletonProps = (SkeletonTextProps | SkeletonBlockProps) & {
  /** Additional class names for the size and layout, such as `h-40 w-full`. */
  className?: string;
};

/**
 * A placeholder with the shape of content that is loading. It is hidden from assistive technology.
 * Place it in a `SkeletonGroup`, which announces that the content is loading.
 */
export const Skeleton = ({
  shape = 'text',
  lines = 1,
  className,
}: SkeletonProps) => {
  const styles = skeletonStyles({ shape });
  if (shape !== 'text') {
    return <span aria-hidden className={styles.root({ className })} />;
  }
  const numbers = Array.from({ length: lines }, (_, line) => line + 1);
  return (
    <span aria-hidden className={styles.root({ className })}>
      {numbers.map((line) => (
        <span key={line} className={styles.line()}>
          <span
            // The last line of a paragraph rarely reaches the end.
            data-short={lines > 1 && line === lines ? true : undefined}
            className={styles.bar()}
          />
        </span>
      ))}
    </span>
  );
};
