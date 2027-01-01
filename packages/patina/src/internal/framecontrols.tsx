'use client';

import {
  type ReactNode,
  type RefObject,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';

import { type Frame, FrameContext, type Offer } from './framecontext.js';

/**
 * The offer whose controls the frame draws: the only one, or, of several that share one view, the
 * one with the lowest order; none when there is none, or when several share nothing.
 */
const drawnOffer = (offers: readonly Offer[]): Offer | undefined => {
  const [first, ...others] = offers;
  if (first === undefined) {
    return undefined;
  }
  const isShared =
    first.sharing !== undefined &&
    others.every((offer) => offer.sharing === first.sharing);
  return others.length === 0 || isShared
    ? others.reduce(
        (lowest, offer) => (offer.order < lowest.order ? offer : lowest),
        first,
      )
    : undefined;
};

type FrameControlsProps = {
  frame: RefObject<HTMLElement | null>;
  /**
   * Called once the controls have changed, gone, or moved between the frame and the slide: the focus
   * may have gone with one that is no longer drawn. A frame with no place of its own for the focus
   * gives none.
   */
  onGone?: () => void;
  /** The slides. */
  children: ReactNode;
};

/**
 * The controls of the slide a frame shows (a carousel's, or a group of pictures, which is one slide
 * always shown), such as a zoomable picture's, drawn over the slides in
 * one place, so they stand still while the slides turn. What is in the current slide offers them
 * (`useFrameControls`); the controls of the slide turned to take the place of the last ones in the
 * same commit, and are the same elements when they are of the same kind, so the focus stays on
 * them. It is a component of its own so that an offer draws the controls again and not the slides,
 * which would offer them again.
 */
export const FrameControls = ({
  frame,
  onGone,
  children,
}: FrameControlsProps) => {
  const [offers, setOffers] = useState<ReadonlyMap<string, Offer>>(
    () => new Map(),
  );
  const drawn = drawnOffer([...offers.values()]);
  const isEachOwn = offers.size > 1 && drawn === undefined;
  const context = useMemo<Frame>(
    () => ({
      contains: (element) => frame.current?.contains(element) ?? false,
      offer: (id, offer) => {
        setOffers((held) => new Map(held).set(id, offer));
        return () =>
          setOffers((held) => {
            const left = new Map(held);
            left.delete(id);
            return left;
          });
      },
      isEachOwn,
    }),
    [frame, isEachOwn],
  );
  const onControlsGone = useEffectEvent(() => onGone?.());
  useLayoutEffect(() => {
    onControlsGone();
  }, [drawn, isEachOwn]);
  return (
    <FrameContext value={context}>
      {children}
      {drawn?.controls}
    </FrameContext>
  );
};
