import {
  IconRelationOneToOne,
  IconZoomIn,
  IconZoomOut,
  IconZoomScan,
} from '@tabler/icons-react';
import { useLocale } from 'react-aria-components';

import { IconButton } from '../../aria/iconbutton/index.js';
import { useMessages } from '../../internal/messages.js';
import { isActualSize, MAX_SCALE, zoomedIn, zoomedOut } from './rules.js';
import { zoomablePictureStyles } from './styles.js';

type ControlsProps = {
  scale: number;
  fit: number;
  isZoomed: boolean;
  /** Zooms to this scale, keeping the room's middle. */
  onZoom: (scale: number) => void;
};

/**
 * A sidecar of `ZoomablePicture`, private to the family: its controls, floating over the room's
 * bottom end. Each is an icon whose name shows as its tooltip, since an icon alone may not say
 * what it does, and says why it cannot be pressed at an end: Zoom out, the scale in words, Zoom
 * in, Fit (the whole picture), and Actual size (its own pixels, one to one).
 */
const C = ({ scale, fit, isZoomed, onZoom }: ControlsProps) => {
  const words = useMessages().zoomablePicture;
  const { locale } = useLocale();
  const styles = zoomablePictureStyles();
  const percent = new Intl.NumberFormat(locale, { style: 'percent' }).format(
    scale,
  );
  return (
    <div className={styles.controls()}>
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
    </div>
  );
};

C.displayName = 'ZoomablePictureControls';
export default C;
