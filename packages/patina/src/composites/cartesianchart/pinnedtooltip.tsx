import { IconX } from '@tabler/icons-react';
import { type RefObject, useId } from 'react';
import { Dialog as AriaDialog, type PopoverProps } from 'react-aria-components';

import { IconButton } from '../../aria/iconbutton/component.js';
import { Popover } from '../../aria/popover/component.js';
import { TOOLTIP_GAP } from './tooltip.js';
import { TooltipContent, type TooltipContentProps } from './tooltipcontent.js';

type PinnedTooltipProps = TooltipContentProps &
  Readonly<{
    /** The mark at the crosshair the tooltip stands beside. */
    anchorRef: RefObject<HTMLDivElement | null>;
    /** The side of the crosshair it stands on. */
    placement: PopoverProps['placement'];
    onClose: () => void;
    closeLabel: string;
  }>;

/**
 * The tooltip pinned by a press on the plot, or Enter or Space from the keyboard, as Cloudscape's:
 * a dialog beside the crosshair, named by its heading, that takes the focus, so what the app puts
 * in it (a link to the records behind a value, say) can be reached and pressed. Its close button,
 * Escape or a press outside it closes it, and the focus goes back to the plot, the crosshair where
 * it was.
 */
export const PinnedTooltip = ({
  anchorRef,
  placement,
  onClose,
  closeLabel,
  ...content
}: PinnedTooltipProps) => {
  const headerId = useId();
  return (
    <Popover
      triggerRef={anchorRef}
      isOpen
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onClose();
        }
      }}
      placement={placement}
      offset={TOOLTIP_GAP}
      className={content.styles.pinned({
        width: content.options?.width ?? 'md',
      })}
    >
      <AriaDialog
        aria-labelledby={headerId}
        className={content.styles.pinnedDialog()}
      >
        <TooltipContent
          {...content}
          headerId={headerId}
          close={
            <IconButton
              size='sm'
              radius='full'
              aria-label={closeLabel}
              onPress={onClose}
              className={content.styles.pinnedClose()}
            >
              <IconX aria-hidden className={content.styles.pinnedCloseIcon()} />
            </IconButton>
          }
        />
      </AriaDialog>
    </Popover>
  );
};
