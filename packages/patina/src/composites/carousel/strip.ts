'use client';

import { animate, type MotionValue, spring } from 'motion/react';
import { useRef } from 'react';

/**
 * The spring a turn and a drag that springs back move with: quick, and settling after a slight
 * overshoot (its damping ratio is about 0.7), so a turn to an end shows a sliver past it for a
 * moment, as a drag past an end gives.
 */
const SPRING = { mass: 1.5, stiffness: 300, damping: 30 } as const;

/** A spring on its way: its curve, and how far along it is, in seconds. */
type Running = Readonly<{
  curve: ReturnType<typeof spring>;
  controls: Readonly<{ time: number }>;
}>;

/** How fast a spring is going, in pixels a second: its curve's slope where it is. */
const slope = ({ curve, controls }: Running): number => {
  const at = Math.max(controls.time * 1000, 0);
  const before = Math.max(at - 1, 0);
  const after = at + 1;
  return (
    ((Number(curve.next(after).value) - Number(curve.next(before).value)) *
      1000) /
    (after - before)
  );
};

/**
 * The spring of a carousel's strip along `x`, private to the family: the function it returns moves
 * the strip to `target`, from `start` at rest, or from where it stands, carried by `shift`, and as
 * fast as it is going. The speed is the running spring's own, not Motion's estimate from the last
 * two frames (`getVelocity`), which takes no frame to be longer than 30ms (motion-dom 14.14.0): on
 * a page held up for longer, it would throw the strip far past its place. A drag, which has no
 * curve, is estimated.
 */
export const useStripSpring = (x: MotionValue<number>) => {
  // The spring on its way, which Motion runs outside React; none once it ends or is stopped.
  const running = useRef<Running>(undefined);
  return (
    target: number,
    { start, shift = 0 }: { start?: number; shift?: number } = {},
  ) => {
    // Read before the jump, which stops what is running.
    const velocity =
      start !== undefined
        ? 0
        : running.current
          ? slope(running.current)
          : x.getVelocity();
    if (start !== undefined || shift !== 0) {
      x.jump(start ?? x.get() + shift);
    }
    const curve = spring({ ...SPRING, keyframes: [x.get(), target], velocity });
    const end = () => {
      if (running.current?.curve === curve) {
        running.current = undefined;
      }
    };
    const controls = animate(x, target, {
      type: 'spring',
      ...SPRING,
      velocity,
      onStop: end,
      onComplete: end,
    });
    running.current = { curve, controls };
  };
};
