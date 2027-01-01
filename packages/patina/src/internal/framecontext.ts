'use client';

import {
  createContext,
  type ReactNode,
  use,
  useId,
  useLayoutEffect,
} from 'react';

/** The controls something in a slide hands to the frame around the slides, which draws them. */
export type Offer = Readonly<{
  controls: ReactNode;
  /**
   * What the pictures of a slide that share one view have in common, such as the handler that
   * takes the view: a slide's pictures with the same one have one set of controls. None for a
   * picture that shares its view with no other.
   */
  sharing: unknown;
  /** Which of the pictures that share a view the controls are for: the one with the lowest. */
  order: number;
}>;

export type Frame = Readonly<{
  /** Whether the element is in the frame, and not in something opened over the page from it. */
  contains: (element: Element) => boolean;
  /** Takes a slide's controls; the function it returns takes them back. */
  offer: (id: string, offer: Offer) => () => void;
  /** Whether the current slide's controls are several, so each stands in its own place. */
  isEachOwn: boolean;
}>;

/** The frame around a slide, for what a slide holds; none outside one. */
export const FrameContext = createContext<Frame | null>(null);

/** Whether the slide around it is the one its frame shows. */
export const FrameSlideContext = createContext(false);

/**
 * Offers controls to the frame around the slide this is in, while that slide is the one shown, and
 * says whether the component draws its controls itself instead: outside a frame, or in a slide of
 * several whose controls are each their own. `controls` is `null` while there are none to draw.
 */
export const useFrameControls = ({
  controls,
  isInFrame,
  sharing,
  order,
}: Offer & {
  /** Whether the component's own element is in the frame (`Frame.contains`). */
  isInFrame: boolean;
}): boolean => {
  const id = useId();
  const frame = use(FrameContext);
  const isShown = use(FrameSlideContext);
  const offer = isInFrame ? frame?.offer : undefined;
  // On every render that changes the controls, before the browser paints, so the frame's are never
  // behind the picture they are for.
  useLayoutEffect(() => {
    if (offer !== undefined && isShown && controls !== null) {
      return offer(id, { controls, sharing, order });
    }
    return undefined;
  }, [offer, isShown, controls, sharing, order, id]);
  return frame === null || !isInFrame || (isShown && frame.isEachOwn);
};
