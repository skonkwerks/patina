'use client';

import {
  IconRelationOneToOne,
  IconZoomIn,
  IconZoomOut,
  IconZoomScan,
} from '@tabler/icons-react';
import type { KeyboardEvent, ReactNode } from 'react';
import { useLocale } from 'react-aria-components';

import { IconButton } from '../../aria/iconbutton/index.js';
import { InlineSeparator } from '../../inlineseparator/index.js';
import { useMessages } from '../../internal/messages.js';
import { isActualSize, MAX_SCALE, zoomedIn, zoomedOut } from './rules.js';
import { zoomablePictureStyles } from './styles.js';

type ControlsProps = {
  scale: number;
  fit: number;
  isZoomed: boolean;
  /** Zooms to this scale, keeping the room's middle. */
  onZoom: (scale: number) => void;
  /** The app's own controls, after the zoom controls and a pipe. */
  actions?: ReactNode;
  /**
   * The picture's keys, for controls a carousel's frame draws, outside the picture's own element:
   * inside it, that element takes them.
   */
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
};

/**
 * A sidecar of `ZoomablePicture`, private to the family: its controls, floating over the room's
 * bottom end, or over a carousel's frame, which draws them for the slide it shows. Each is an icon
 * whose name shows as its tooltip, since an icon alone may not say what it does, and says why it
 * cannot be pressed at an end: Zoom out, the scale in words, Zoom in, Fit (the whole picture), and
 * Actual size (its own pixels, one to one). The app's own controls come last, after a pipe.
 */
const C = ({
  scale,
  fit,
  isZoomed,
  onZoom,
  actions,
  onKeyDown,
}: ControlsProps) => {
  const words = useMessages().zoomablePicture;
  const { locale } = useLocale();
  const styles = zoomablePictureStyles();
  const percent = new Intl.NumberFormat(locale, { style: 'percent' }).format(
    scale,
  );
  // Whether React draws anything for them: it draws nothing for `null` or a condition's `false`.
  const hasActions = typeof (actions ?? false) !== 'boolean';
  return (
    <div className={styles.controls()} onKeyDown={onKeyDown}>
      <IconButton
        size='sm'
        aria-label={words.zoomOutLabel}
        hasTooltip
        disabledReason={isZoomed ? undefined : words.fittedReason}
        onPress={() => onZoom(zoomedOut(scale, fit))}
      >
        <IconZoomOut aria-hidden className={styles.icon()} />
      </IconButton>
      <span className={styles.percent()}>{percent}</span>
      <IconButton
        size='sm'
        aria-label={words.zoomInLabel}
        hasTooltip
        disabledReason={scale >= MAX_SCALE ? words.largestReason : undefined}
        onPress={() => onZoom(zoomedIn(scale, fit))}
      >
        <IconZoomIn aria-hidden className={styles.icon()} />
      </IconButton>
      <IconButton
        size='sm'
        aria-label={words.fitLabel}
        hasTooltip
        disabledReason={isZoomed ? undefined : words.fittedReason}
        onPress={() => onZoom(fit)}
      >
        <IconZoomScan aria-hidden className={styles.icon()} />
      </IconButton>
      <IconButton
        size='sm'
        aria-label={words.actualSizeLabel}
        hasTooltip
        disabledReason={
          isActualSize(scale) ? words.actualSizeReason : undefined
        }
        onPress={() => onZoom(1)}
      >
        <IconRelationOneToOne aria-hidden className={styles.icon()} />
      </IconButton>
      {hasActions && (
        <InlineSeparator layer='overlay' className={styles.separator()} />
      )}
      {actions}
    </div>
  );
};

C.displayName = 'ZoomablePictureControls';
export default C;
