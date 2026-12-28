import { DOT_RADIUS } from './geometry.js';

/**
 * A dot's shape, so a state shows in more than its color: `solid`, a `ring`, a `crescent`, or a
 * `bar` across it.
 */
export type AvatarDotShape = 'solid' | 'ring' | 'crescent' | 'bar';

export type DotCutProps = {
  shape: AvatarDotShape;
  /** The dot's center. */
  cx: number;
  cy: number;
};

/**
 * What a dot's shape cuts out of it, in black inside the dot's mask, so the page shows through:
 * the ring's hole, half the dot across; the bite that leaves a crescent, toward the top left, as
 * a moon is drawn in every language; the bar across the middle. A solid dot cuts nothing.
 */
export const DotCut = ({ shape, cx, cy }: DotCutProps) => {
  switch (shape) {
    case 'solid': {
      return null;
    }
    case 'ring': {
      return <circle cx={cx} cy={cy} r={DOT_RADIUS / 2} fill='black' />;
    }
    case 'crescent': {
      return (
        <circle
          cx={cx - DOT_RADIUS / 2}
          cy={cy - DOT_RADIUS / 2}
          r={DOT_RADIUS * 0.75}
          fill='black'
        />
      );
    }
    case 'bar': {
      return (
        <rect
          x={cx - DOT_RADIUS * 0.75}
          y={cy - DOT_RADIUS / 4}
          width={DOT_RADIUS * 1.5}
          height={DOT_RADIUS / 2}
          rx={DOT_RADIUS / 4}
          fill='black'
        />
      );
    }
  }
};
