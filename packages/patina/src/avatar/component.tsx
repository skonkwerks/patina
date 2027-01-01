'use client';

import { IconUser } from '@tabler/icons-react';
import { use, useState } from 'react';
import { useLocale } from 'react-aria-components';

import type { StatusTone } from '../internal/statustone.js';
import { AvatarGroupContext, type AvatarSize } from './context.js';
import type { AvatarDotShape } from './dotcut.js';
import { type AvatarDotPlacement, AvatarFrame } from './frame.js';
import { textCenterX, textSize } from './geometry.js';
import { graphemesOf, nameInitials } from './initials.js';
import type { AvatarRadius } from './outline.js';
import { avatarStyles } from './styles.js';

/**
 * A status dot on an `Avatar`.
 */
export type AvatarDot = Readonly<{
  /**
   * The color of the dot, such as `success` for online, `warning` for away, `error` for busy and
   * `neutral` for offline.
   */
  tone: StatusTone;
  /**
   * The shape of the dot. Use a different shape for each status, so that they can be distinguished
   * without color. Defaults to `solid`.
   */
  shape?: AvatarDotShape;
  /** The status as text for assistive technology, such as "Online". */
  label: string;
  /**
   * The corner of the avatar. Use a bottom corner for presence and a top corner for notifications.
   * Defaults to `top end`.
   */
  placement?: AvatarDotPlacement;
}>;

export type AvatarProps = {
  /**
   * The name of the person or organization. It is the accessible name and the source of the
   * initials.
   */
  name: string;
  /** Text displayed instead of the initials of `name`. An empty string displays a person icon. */
  initials?: string;
  /** The URL of a picture. The initials are displayed while it loads and when it fails to load. */
  src?: string;
  /** The size: 24, 32 or 40 pixels. An `AvatarGroup` overrides it. Defaults to `md`. */
  size?: AvatarSize;
  /**
   * The shape: `full` for a circle and `md` for a rounded square. An `AvatarGroup` overrides it.
   * Defaults to `full`.
   */
  radius?: AvatarRadius;
  /** A status dot. It is not displayed in an `AvatarGroup`. */
  dot?: AvatarDot;
  /**
   * Whether the avatar is hidden from assistive technology because the name is displayed next to
   * it. The label of `dot` remains available. Defaults to `false`.
   */
  isDecorative?: boolean;
  /**
   * Additional class names for layout. For a custom size, set the CSS variable `--avatar-size`,
   * such as `[--avatar-size:4rem]`.
   */
  className?: string;
};

/**
 * The picture of a person or organization. Without a picture, it displays initials, or an icon
 * when there are none.
 */
export const Avatar = ({
  name,
  initials,
  src,
  size,
  radius = 'full',
  dot,
  isDecorative = false,
  className,
}: AvatarProps) => {
  const group = use(AvatarGroupContext);
  const { locale, direction } = useLocale();
  const letters =
    initials === undefined
      ? nameInitials(name, locale)
      : graphemesOf(initials, locale);
  // The outcome of loading the picture at `src`; a new `src` is loading until its own outcome.
  const [outcome, setOutcome] = useState<
    Readonly<{ src: string; isLoaded: boolean }> | undefined
  >(undefined);
  const hasOutcome = outcome !== undefined && outcome.src === src;
  const isLoaded = hasOutcome && outcome.isLoaded;
  const hasFailed = hasOutcome && !outcome.isLoaded;
  const isUnder = (group?.index ?? 0) > 0;
  const shownDot = group === null ? dot : undefined;
  const textX = textCenterX(isUnder, direction === 'rtl');
  const styles = avatarStyles({
    size: group?.size ?? size,
    isUnder,
    isLoaded,
  });
  return (
    <span
      className={styles.root({ className })}
      aria-hidden={isDecorative && shownDot === undefined ? true : undefined}
    >
      <AvatarFrame
        radius={group?.radius ?? radius}
        label={isDecorative ? undefined : name}
        dot={
          shownDot === undefined
            ? undefined
            : {
                tone: shownDot.tone,
                shape: shownDot.shape ?? 'solid',
                placement: shownDot.placement ?? 'top end',
              }
        }
        isUnder={isUnder}
        picture={
          src === undefined || hasFailed
            ? undefined
            : {
                src,
                className: styles.image(),
                onLoad: () => setOutcome({ src, isLoaded: true }),
                onError: () => setOutcome({ src, isLoaded: false }),
              }
        }
      >
        {letters.length === 0 ? (
          <IconUser
            aria-hidden
            x={textX - 30}
            y={20}
            size={60}
            stroke={1.75}
            className={styles.icon()}
          />
        ) : (
          <text
            x={textX}
            y={50}
            textAnchor='middle'
            dominantBaseline='central'
            fontSize={textSize(letters.length, isUnder)}
            className={styles.initials()}
          >
            {letters.join('')}
          </text>
        )}
      </AvatarFrame>
      {shownDot && <span className='sr-only'>{shownDot.label}</span>}
    </span>
  );
};
