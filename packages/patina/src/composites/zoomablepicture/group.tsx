import { type ReactNode, useRef } from 'react';

import { FrameSlideContext } from '../../internal/framecontext.js';
import { FrameControls } from '../../internal/framecontrols.js';
import { zoomablePictureGroupStyles } from './styles.js';

export type ZoomablePictureGroupProps = {
  /**
   * The `ZoomablePicture`s, each in a box with a height, given the same `view` and the same
   * `onViewChange`, and the same `actions` where there are some.
   */
  children: ReactNode;
  /** Layout only: the group's size, and how its pictures stand in it, such as `grid grid-cols-2`. */
  className?: string;
};

/**
 * Pictures side by side that zoom and pan as one, such as photos compared, with one set of zoom
 * controls for them all: at the group's bottom end corner, where each picture alone would draw its
 * own. They are the ones of the picture with the smallest fit, which can always take the view out
 * again, with its `actions` after them. A picture given a `viewKey` can be moved on its own, to line
 * it up with the others. Pictures that share no view each keep their own controls, so
 * a control that switches between the two stands outside `actions`: it would go with its bar. In
 * a `Carousel` or a `MediaViewer` the frame does the same for a slide's pictures, so they need no
 * group there.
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
