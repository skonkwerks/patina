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

/** A dot on an avatar: a person's presence or something waiting for them, in words as well. */
export type AvatarDot = Readonly<{
  /**
   * Its color: `success` for online, `warning` for away, `error` for busy or unread, `neutral` for
   * offline.
   */
  tone: StatusTone;
  /**
   * Its shape: `solid` unless given, a `ring`, a `crescent`, or a `bar` across it. Where dots tell
   * states apart, as a presence does, each state takes its own shape as well as its own tone, since
   * a color alone is lost to many eyes: online a solid `success` dot, away a `warning` crescent,
   * busy an `error` bar, offline a `neutral` ring. A dot that only says something is waiting, such
   * as unread messages, stays solid, and stands at a top corner while a presence stands at a bottom
   * one, so a solid dot's meaning shows in its place as well as its color.
   */
  shape?: AvatarDotShape;
  /** What it says, for assistive technology, such as "Online" or "3 unread". */
  label: string;
  /**
   * The corner it stands at; `top end` unless given, the place of a mark of something waiting. A
   * presence gives a bottom corner.
   */
  placement?: AvatarDotPlacement;
}>;

export type AvatarProps = {
  /**
   * The person's or the thing's name: the avatar's accessible name, and where its initials come
   * from (the first letter of the first word and of the last). A name that gives no initial draws a
   * person icon.
   */
  name: string;
  /**
   * The letters drawn in place of a picture, in place of the ones taken from `name`, such as an
   * organization's own short name. An empty string draws the person icon, as for an anonymous
   * visitor.
   */
  initials?: string;
  /**
   * The picture's address. The initials show while it loads and if it fails; it fades in when it
   * arrives.
   */
  src?: string;
  /** 24, 32 or 40 pixels; `md` unless given. In an `AvatarGroup`, the group's size. */
  size?: AvatarSize;
  /**
   * A circle (`full`, the default) or a square with rounded corners (`md`). In an `AvatarGroup`,
   * the group's.
   */
  radius?: AvatarRadius;
  /**
   * A dot on the outline, in its tone and shape and with its words, at a corner. Not drawn in an
   * `AvatarGroup`, nor its words read: the avatars overlap there, so a dot would be cut or covered.
   * A presence belongs where each person shows in full, such as a list of members.
   */
  dot?: AvatarDot;
  /**
   * The name is already shown beside the avatar, so assistive technology skips it rather than read
   * the name twice. A dot's words are still read.
   */
  isDecorative?: boolean;
  /**
   * Layout only, such as a margin; merged last. A larger avatar sets `[--avatar-size:4rem]` here.
   */
  className?: string;
};

/**
 * A person, or an organization or a bot, as their picture, or their initials when there is no
 * picture or it fails to load, or a person icon when the name gives no initial. It is drawn as one
 * SVG, so it is sharp at any size and the initials scale with it. A dot marks presence or
 * something waiting, cut into the outline with a gap. In an `AvatarGroup` it takes the group's
 * size and shape, tucks under the avatar before it, and draws no dot.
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
