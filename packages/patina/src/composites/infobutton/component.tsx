'use client';

import { IconInfoCircle } from '@tabler/icons-react';

import {
  IconButton,
  type IconButtonProps,
} from '../../aria/iconbutton/index.js';
import { infoButtonStyles } from './styles.js';

export type InfoButtonProps = Omit<IconButtonProps, 'children' | 'size'>;

/**
 * An icon button with an information icon, for help on a page, section or field. The application
 * determines what it opens, such as the side panel or a popover.
 */
export const InfoButton = (props: InfoButtonProps) => {
  const styles = infoButtonStyles();
  return (
    <IconButton {...props} size='sm'>
      <IconInfoCircle aria-hidden className={styles.icon()} />
    </IconButton>
  );
};
