'use client';

import { IconZoomIn } from '@tabler/icons-react';

import { Button } from '../../aria/button/component.js';
import type { Messages } from '../../internal/messages.js';
import type { cartesianChartStyles } from './styles.js';
import type { Zoom } from './zoom.js';

type ZoomControlsProps = Readonly<{
  zoom: Zoom;
  /** Why a range cannot be chosen now, if it cannot. */
  disabledReason: string | undefined;
  messages: Messages['chart'];
  styles: ReturnType<typeof cartesianChartStyles>;
}>;

/**
 * The zoom's controls: a toggle for the mode in which two presses choose a range, for a reader who
 * does not drag, and a button that shows the full range again. Both always stand, and say why while
 * they cannot be pressed, so pressing one never takes the focus away.
 */
export const ZoomControls = ({
  zoom,
  disabledReason,
  messages,
  styles,
}: ZoomControlsProps) => (
  <>
    <Button
      size='sm'
      variant={zoom.isChoosing ? 'solid' : 'outline'}
      tone={zoom.isChoosing ? 'primary' : 'neutral'}
      aria-pressed={zoom.isChoosing}
      onPress={zoom.isChoosing ? zoom.exit : zoom.enter}
      {...(disabledReason === undefined || zoom.isChoosing
        ? {}
        : { disabledReason })}
    >
      <IconZoomIn aria-hidden className={styles.viewIcon()} />
      {messages.zoomLabel}
    </Button>
    <Button
      size='sm'
      variant='outline'
      onPress={zoom.reset}
      {...(zoom.span === undefined
        ? { disabledReason: messages.resetZoomReason }
        : {})}
    >
      {messages.resetZoomLabel}
    </Button>
  </>
);
