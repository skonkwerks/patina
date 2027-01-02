'use client';

import { type ReactNode, use } from 'react';
import {
  GridListItem as AriaGridListItem,
  type GridListItemProps as AriaGridListItemProps,
  Text,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { lookOf } from '../../internal/looks.js';
import { PAN_DRAG_HANDLE } from '../../panscroll/index.js';
import { gridListTileStateStyles } from '../gridlist/index.js';
import { MediaStripCheckerboardContext } from './backdrop.js';

export const mediaStripItemStyles = tv({
  extend: gridListTileStateStyles,
  base: 'group overflow-hidden text-xs',
  slots: {
    media: 'aspect-square w-full overflow-hidden',
    caption: 'flex min-w-0 items-center gap-1 px-2 py-1',
    startContent: 'flex shrink-0 items-center gap-1',
    title: 'min-w-0 flex-1 truncate text-sm font-medium',
    dragHandle: 'flex shrink-0 items-center',
    endContent: 'flex shrink-0 items-center gap-1',
    description: 'min-w-0 px-2 pb-2',
  },
  variants: {
    // What shows where a picture's shape differs from the square frame, and through a picture's
    // clear parts: the plain canvas, or the checkerboard (patina.css) where the strip asks for it.
    hasCheckerboard: {
      false: { media: 'bg-canvas' },
      true: { media: 'checkerboard' },
    },
    isCompact: {
      // A compact tile keeps its picture alone and lays the caption over its bottom edge: shown by
      // the pointer over the tile, by focus within it, and always on a touch screen, which has no
      // hover, so the caption is never reachable by hover alone. The caption keeps its whole line,
      // the drag handle included, so a compact reorderable tile's handle shows whenever the
      // caption does: under the pointer, when the keyboard reaches it, and always on touch.
      true: {
        caption:
          'bg-surface/90 absolute inset-x-0 bottom-0 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100',
        // Hidden from sight, not from assistive technology: it still tells apart tiles that share a
        // title, whatever the strip's size.
        description: 'sr-only',
      },
    },
  },
  defaultVariants: { hasCheckerboard: false },
});

export type MediaStripItemProps = Omit<
  AriaGridListItemProps,
  'children' | 'textValue' | 'className'
> & {
  /** Content before the title, such as the position of the item. */
  startContent?: ReactNode;
  /** The title, which is also the accessible name of the item. It is truncated to one line. */
  title: string;
  /**
   * An `IconButton` with `slot="drag"` that reorders the item, for a strip with `dragAndDropHooks`.
   * It is required for reordering with a keyboard. Set `draggable={false}` on the pictures.
   */
  dragHandle?: ReactNode;
  /**
   * The content of the square tile, typically an `img`. Use `ImageOverlay` for content on top of
   * it.
   */
  media: ReactNode;
  /** Content after the title, such as an `IconMark`. */
  endContent?: ReactNode;
  /**
   * A second line under the title, such as `InlineMetadata`. It is the accessible description of
   * the item. Set it on all items or on none.
   */
  description?: ReactNode;
  /**
   * Whether the title is only displayed on hover, on focus and on touch screens, over the picture.
   * Use it for small tiles. Defaults to `false`.
   */
  isCompact?: boolean;
};

/**
 * A picture tile with a title in a `MediaStrip`.
 */
export const MediaStripItem = ({
  startContent,
  title,
  dragHandle,
  media,
  endContent,
  description,
  isCompact = false,
  ...rest
}: MediaStripItemProps) => {
  const hasCheckerboard = use(MediaStripCheckerboardContext);
  const styles = mediaStripItemStyles({ hasCheckerboard, isCompact });
  return (
    <AriaGridListItem
      {...rest}
      textValue={title}
      className={(renderProps) =>
        mediaStripItemStyles({ ...lookOf(renderProps), isCompact }).base()
      }
    >
      <div className={styles.media()}>{media}</div>
      <div className={styles.caption()}>
        {startContent && (
          <span className={styles.startContent()}>{startContent}</span>
        )}
        <span className={styles.title()}>{title}</span>
        {dragHandle && (
          // Marked as the tile's handle, so a strip under `PanScroll` lets the mouse pick the tile
          // up from here and pans from anywhere else.
          <span className={styles.dragHandle()} {...{ [PAN_DRAG_HANDLE]: '' }}>
            {dragHandle}
          </span>
        )}
        {endContent && (
          <span className={styles.endContent()}>{endContent}</span>
        )}
      </div>
      {description && (
        <Text
          slot='description'
          elementType='div'
          className={styles.description()}
        >
          {description}
        </Text>
      )}
    </AriaGridListItem>
  );
};
