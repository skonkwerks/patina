import { SQUARE_CORNER } from './geometry.js';

/** An avatar's shape: a circle, or a square with rounded corners for an organization or a bot. */
export type AvatarRadius = 'md' | 'full';

export type OutlineProps = {
  /** The shape. */
  radius: AvatarRadius;
  /** How far it grows on every side, for a cutout with a gap. */
  grow?: number;
  /** How far along it is moved, for the cutout where the avatar before stands in a group. */
  dx?: number;
  className?: string;
  /** Its fill, inside a mask: white keeps what is under it, black cuts it out. */
  fill?: string;
  mask?: string;
  /** Drawn as the edge: a stroke 2 pixels wide at any size, the mask keeping its inner pixel. */
  isEdge?: boolean;
};

/** An avatar's outline in its SVG's units, grown by `grow` on every side and moved `dx` along. */
export const Outline = ({
  radius,
  grow = 0,
  dx = 0,
  className,
  fill,
  mask,
  isEdge = false,
}: OutlineProps) => {
  const paint = isEdge
    ? ({
        fill: 'none',
        strokeWidth: 2,
        vectorEffect: 'non-scaling-stroke',
      } as const)
    : { fill };
  return radius === 'full' ? (
    <circle
      cx={50 + dx}
      cy={50}
      r={50 + grow}
      className={className}
      mask={mask}
      {...paint}
    />
  ) : (
    <rect
      x={dx - grow}
      y={-grow}
      width={100 + 2 * grow}
      height={100 + 2 * grow}
      rx={SQUARE_CORNER + grow}
      className={className}
      mask={mask}
      {...paint}
    />
  );
};
