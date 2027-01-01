'use client';

import { type ReactNode, useRef } from 'react';

import { FrameSlideContext } from '../../internal/framecontext.js';
import { FrameControls } from '../../internal/framecontrols.js';
import { zoomablePictureGroupStyles } from './styles.js';

export type ZoomablePictureGroupProps = {
  /**
   * The `ZoomablePicture` components, each in a container with a height. Pass the same `view`,
   * `onViewChange` and `actions` to all of them.
   */
  children: ReactNode;
  /** Additional class names for layout, such as `grid grid-cols-2`. */
  className?: string;
};

/**
 * Displays one set of zoom controls for pictures that share a view. It is not required inside a
 * `Carousel` or `MediaViewer`, whose frame does the same. Pictures that do not share a view keep
 * their own controls.
 */
export const ZoomablePictureGroup = ({
  children,
  className,
}: ZoomablePictureGroupProps) => {
  const group = useRef<HTMLDivElement>(null);
  return (
    <div ref={group} className={zoomablePictureGroupStyles({ className })}>
      <FrameControls frame={group}>
        <FrameSlideContext value>{children}</FrameSlideContext>
      </FrameControls>
    </div>
  );
};
