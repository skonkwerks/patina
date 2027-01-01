'use client';

import { type ReactNode, useId } from 'react';
import { useLocale } from 'react-aria-components';

import type { StatusTone } from '../internal/statustone.js';
import { type AvatarDotShape, DotCut } from './dotcut.js';
import { DOT_RADIUS, edgeInset, GAP, GROUP_STEP } from './geometry.js';
import { type AvatarRadius, Outline } from './outline.js';
import { avatarStyles } from './styles.js';

/**
 * The corners for a status dot. `start` and `end` follow the reading direction.
 */
export type AvatarDotPlacement =
  'top end' | 'bottom end' | 'top start' | 'bottom start';

/** The picture an avatar draws over its fill, and what it hears of its loading. */
export type AvatarFramePicture = Readonly<{
  src: string;
  className: string;
  onLoad: () => void;
  onError: () => void;
}>;

/** A mask's room: all of it and well past the avatar, so a mask clips nothing it is not told to. */
const MASK_ROOM = { x: -50, y: -50, width: 200, height: 200 } as const;

export type AvatarFrameProps = {
  /** The shape. */
  radius: AvatarRadius;
  /**
   * The accessible name of the drawing; without it the drawing is hidden from assistive
   * technology.
   */
  label: string | undefined;
  /**
   * A dot on the outline, in its tone and its shape, at its corner. None under another avatar
   * (`isUnder`), which would cut it.
   */
  dot:
    | Readonly<{
        tone: StatusTone;
        shape: AvatarDotShape;
        placement: AvatarDotPlacement;
      }>
    | undefined;
  /** Under the avatar before it in a group: cut where that one stands, with a gap. */
  isUnder: boolean;
  /** What is drawn on the neutral fill: the initials, an icon, a count. */
  children: ReactNode;
  /** A picture over the fill, cropped to cover the outline. */
  picture?: AvatarFramePicture;
};

/**
 * An avatar's drawing, shared by `Avatar` and the group's count of the rest: one SVG of the neutral
 * fill, what is drawn on it, and a picture over it, all inside the outline. The outline, a dot's
 * cutout and, in a group, the cutout where the avatar on top stands are one mask, so each cut
 * leaves a gap that shows the page behind on any background, rather than a ring in the page's
 * color. The picture is an SVG `image`, which the mask applies to in every browser, cropped to
 * cover the box (`xMidYMid slice`). A picture is best square: SVG 2 has an SVG picture cover the
 * box too, but Chromium fits one whose own root keeps its aspect ratio as that root says. A faint
 * edge, one pixel inside the outline, keeps the shape when a picture's edges are the page's color.
 * A dot's shape is cut out of it in a mask of its own.
 */
export const AvatarFrame = ({
  radius,
  label,
  dot,
  isUnder,
  children,
  picture,
}: AvatarFrameProps) => {
  // useId's characters other than letters, digits, `_` and `-` would need escaping in `url(#…)`.
  const id = `avatar${useId().replace(/[^\w-]/g, '')}`;
  const isRtl = useLocale().direction === 'rtl';
  const styles = avatarStyles({ dotTone: dot?.tone });
  const inset = edgeInset(radius === 'full');
  const dotAt =
    dot === undefined
      ? undefined
      : {
          shape: dot.shape,
          cx: dot.placement.endsWith('end') !== isRtl ? 100 - inset : inset,
          cy: dot.placement.startsWith('top') ? inset : 100 - inset,
        };
  const contentMask = `url(#${id}-content)`;
  return (
    <svg
      viewBox='0 0 100 100'
      role={label === undefined ? undefined : 'img'}
      aria-label={label}
      aria-hidden={label === undefined ? true : undefined}
      className={styles.svg()}
    >
      <defs>
        <mask id={`${id}-content`} maskUnits='userSpaceOnUse' {...MASK_ROOM}>
          <Outline radius={radius} fill='white' />
          {dotAt && (
            <circle
              cx={dotAt.cx}
              cy={dotAt.cy}
              r={DOT_RADIUS + GAP}
              fill='black'
            />
          )}
          {/* The avatar before this one in a group stands toward the start: the left, or the
              right in a right-to-left language. */}
          {isUnder && (
            <Outline
              radius={radius}
              grow={GAP}
              dx={isRtl ? GROUP_STEP : -GROUP_STEP}
              fill='black'
            />
          )}
        </mask>
        {dotAt && dotAt.shape !== 'solid' && (
          <mask id={`${id}-dot`} maskUnits='userSpaceOnUse' {...MASK_ROOM}>
            <rect {...MASK_ROOM} fill='white' />
            <DotCut {...dotAt} />
          </mask>
        )}
      </defs>
      <g mask={contentMask}>
        <Outline radius={radius} className={styles.fallback()} />
        {children}
        {picture && (
          <image
            key={picture.src}
            href={picture.src}
            width={100}
            height={100}
            preserveAspectRatio='xMidYMid slice'
            className={picture.className}
            onLoad={picture.onLoad}
            onError={picture.onError}
          />
        )}
      </g>
      <Outline
        radius={radius}
        isEdge
        mask={contentMask}
        className={styles.edge()}
      />
      {dotAt && (
        <circle
          cx={dotAt.cx}
          cy={dotAt.cy}
          r={DOT_RADIUS}
          mask={dotAt.shape === 'solid' ? undefined : `url(#${id}-dot)`}
          className={styles.dot()}
        />
      )}
    </svg>
  );
};
