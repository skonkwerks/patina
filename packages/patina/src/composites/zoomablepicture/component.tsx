'use client';

import type { ReactNode } from 'react';

import Picture from './picture.js';

/** The zoom and position of a picture, independent of the size of its container. */
export type ZoomablePictureView = Readonly<{
  /** The displayed size divided by the size in pixels. `1` is the actual size. */
  scale: number;
  /** The point at the center of the container, as fractions of the width and height of the picture. */
  center: Readonly<{ x: number; y: number }>;
  /**
   * The offset of each picture that is moved independently, by `viewKey`, as fractions of its width
   * and height.
   */
  offsets?: Readonly<Record<string, Readonly<{ x: number; y: number }>>>;
}>;

export type ZoomablePictureProps = {
  /** The URL of the picture, such as a preview with a reduced resolution. */
  src: string;
  /** The alternative text. */
  alt: string;
  /** The width of the full-size picture in pixels. */
  width: number;
  /** The height of the full-size picture in pixels. */
  height: number;
  /**
   * The URL of the full-size picture, up to 16,384 pixels on its longer side. It replaces `src`
   * when it has loaded.
   */
  fullSizeSrc?: string;
  /**
   * Called once when the picture is first displayed beyond the resolution of `src`, such as when it
   * is zoomed in. Provide `fullSizeSrc` in response.
   */
  onFullSizeWanted?: () => void;
  /** Called when `src` cannot be loaded. */
  onError?: () => void;
  /** Called when `fullSizeSrc` cannot be loaded. The picture from `src` remains displayed. */
  onFullSizeError?: () => void;
  /**
   * Content drawn over the picture, which follows its zoom and position, such as annotations.
   * Position it in percentages, and set `pointer-events-none` unless it is interactive.
   */
  children?: ReactNode;
  /**
   * Whether the picture is in the current slide of a carousel. The zoom is reset when it becomes
   * `false`. Defaults to `true`.
   */
  isCurrent?: boolean;
  /**
   * The controlled zoom and position, or `null` when the picture is fitted. When omitted, the
   * picture manages its own view.
   */
  view?: ZoomablePictureView | null;
  /**
   * Called when the user zooms or pans, with `null` when the picture is fitted. Pass the value back
   * to `view` without rounding it.
   */
  onViewChange?: (view: ZoomablePictureView | null) => void;
  /**
   * Identifies the picture in a shared view. It allows the picture to be moved independently, by
   * dragging or with the arrow keys while Shift is held.
   */
  viewKey?: string;
  /**
   * Whether panning moves only this picture, as an alternative to holding Shift. Requires
   * `viewKey`. Defaults to `false`.
   */
  isMovedAlone?: boolean;
  /**
   * Additional controls after the zoom controls, such as an `IconToggle` of size `sm`. Pass the
   * same controls to pictures that share a view.
   */
  actions?: ReactNode;
  /**
   * Additional class names for layout. The picture fills its container, which must have a height.
   */
  className?: string;
};

/**
 * Displays a picture fitted to its container that can be zoomed to four times its actual size and
 * panned. The user zooms with the controls, a pinch, the wheel with Control or Command held, or
 * the keyboard. Inside a `Carousel` or `MediaViewer`, the controls are displayed in the frame, and
 * slide changes by drag or arrow key are suspended while the picture is zoomed in. Pictures with
 * the same `view` and `onViewChange` zoom and pan together.
 */
export const ZoomablePicture = (props: ZoomablePictureProps) => (
  <Picture {...props} />
);
