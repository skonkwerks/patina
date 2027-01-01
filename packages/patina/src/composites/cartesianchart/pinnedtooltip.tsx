'use client';

import { IconX } from '@tabler/icons-react';
import { type ReactNode, useId, useMemo, useState } from 'react';
import { Dialog as AriaDialog, type PopoverProps } from 'react-aria-components';

import { IconButton } from '../../aria/iconbutton/component.js';
import { Popover } from '../../aria/popover/component.js';
import type { cartesianChartStyles } from './styles.js';
import { TOOLTIP_GAP } from './tooltip.js';

type PinnedTooltipProps = Readonly<{
  /** The mark the tooltip stands beside: its look, and where it is in the plot, in pixels. */
  anchor: Readonly<{
    className: string;
    place: Readonly<{ left?: number; top?: number; height?: number }>;
  }>;
  /** The side of the mark it stands on. */
  placement: PopoverProps['placement'];
  width: 'sm' | 'md' | 'lg';
  onClose: () => void;
  closeLabel: string;
  styles: ReturnType<typeof cartesianChartStyles>;
  /** What it says, given the id its heading takes and the close button to put beside it. */
  children: (headerId: string, close: ReactNode) => ReactNode;
}>;

/**
 * The tooltip pinned by a press on the plot, or Enter or Space from the keyboard, as Cloudscape's:
 * a dialog beside the crosshair or the slice, named by its heading, that takes the focus, so what the app puts
 * in it (a link to the records behind a value, say) can be reached and pressed. Its close button,
 * Escape or a press outside it closes it, and the focus goes back to the plot, its mark where it
 * was.
 *
 * React Aria places a popover once, and again when its trigger is another element. So the mark is a
 * new element wherever new data or a new size moves it, and the tooltip, with the focus in it, goes
 * along.
 */
export const PinnedTooltip = ({
  anchor,
  placement,
  width,
  onClose,
  closeLabel,
  styles,
  children,
}: PinnedTooltipProps) => {
  const headerId = useId();
  const [mark, setMark] = useState<HTMLDivElement | null>(null);
  const markRef = useMemo(() => ({ current: mark }), [mark]);
  const { left, top, height } = anchor.place;
  return (
    <>
      <div
        key={`${String(left)},${String(top)},${String(height)}`}
        ref={setMark}
        className={anchor.className}
        style={{ left, top, height }}
      />
      {mark !== null && (
        <Popover
          triggerRef={markRef}
          isOpen
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              onClose();
            }
          }}
          placement={placement}
          offset={TOOLTIP_GAP}
          className={styles.pinned({ width })}
        >
          <AriaDialog
            aria-labelledby={headerId}
            className={styles.pinnedDialog()}
          >
            {children(
              headerId,
              <IconButton
                size='sm'
                radius='full'
                aria-label={closeLabel}
                onPress={onClose}
                className={styles.pinnedClose()}
              >
                <IconX aria-hidden className={styles.pinnedCloseIcon()} />
              </IconButton>,
            )}
          </AriaDialog>
        </Popover>
      )}
    </>
  );
};
