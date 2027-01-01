'use client';

import { use } from 'react';
import { useLocale } from 'react-aria-components';

import { useMessages } from '../internal/messages.js';
import { AvatarGroupContext } from './context.js';
import { AvatarFrame } from './frame.js';
import { textCenterX, textSize } from './geometry.js';
import { avatarStyles } from './styles.js';

/**
 * The avatar at the end of an `AvatarGroup` that stands for the ones not shown: "+4", in the
 * locale's digits, named "4 more" (`Messages`' `avatarGroup.moreLabel`). Its text shrinks as the
 * number grows, so "+128" still fits the outline.
 */
export const AvatarMore = ({ count }: { count: number }) => {
  const group = use(AvatarGroupContext);
  const { locale, direction } = useLocale();
  const words = useMessages().avatarGroup;
  const text = `+${new Intl.NumberFormat(locale).format(count)}`;
  const isUnder = (group?.index ?? 0) > 0;
  const styles = avatarStyles({ size: group?.size, isUnder });
  return (
    <span className={styles.root()}>
      <AvatarFrame
        radius={group?.radius ?? 'full'}
        label={words.moreLabel(count)}
        dot={undefined}
        isUnder={isUnder}
      >
        <text
          x={textCenterX(isUnder, direction === 'rtl')}
          y={50}
          textAnchor='middle'
          dominantBaseline='central'
          fontSize={textSize(text.length, isUnder)}
          className={styles.initials()}
        >
          {text}
        </text>
      </AvatarFrame>
    </span>
  );
};
