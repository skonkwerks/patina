'use client';

import { type ReactNode, use, useState } from 'react';
import {
  Modal,
  ModalOverlay,
  type ModalOverlayProps,
  type ModalRenderProps,
  OverlayTriggerStateContext,
  Sheet,
  SheetBackdrop,
  SheetOverlay,
} from 'react-aria-components';

import { OverlayContextBoundary } from '../../internal/overlaycontextboundary.js';
import { PhoneLayoutContext } from '../../internal/phone.js';
import { ScrollBars } from '../../scrollbars/bars.js';
import { dialogSheetStyles, dialogStyles } from './component.js';
import { DialogPlacementContext, DismissDisabledContext } from './context.js';
import SheetFocusGate from './sheetfocusgate.js';

export type DialogModalProps = Omit<
  ModalOverlayProps,
  'isKeyboardDismissDisabled' | 'isDismissable' | 'className'
> & {
  /** Additional class names for the width. The default is `max-w-md`. */
  className?: string;
  /**
   * The position: `center`, or `right` for a panel with the height of the window. Defaults to
   * `center`.
   */
  placement?: 'center' | 'right';
  /**
   * Whether the dialog cannot be closed, such as while an action started in it is running. Defaults
   * to `false`.
   */
  isDismissDisabled?: boolean;
  /**
   * Whether `Escape` and a press outside the dialog close it. Set `false` when closing would
   * discard input. Defaults to `true`.
   */
  isDismissable?: boolean;
};

/**
 * The modal container of a `Dialog`. On narrow screens, it is displayed at the bottom of the
 * window.
 */
export const DialogModal = ({
  className,
  placement = 'center',
  children,
  isDismissDisabled = false,
  isDismissable = true,
  ...rest
}: DialogModalProps) => {
  // Whether it is open: as the app holds it, or as its `DialogTrigger` does; one opened by neither
  // (`defaultOpen` alone) counts as open from its mount.
  const trigger = use(OverlayTriggerStateContext);
  const isOpen = rest.isOpen ?? trigger?.isOpen ?? true;
  // The shape it opens in, held until it opens again: the shell's classification as of the opening.
  const isPhoneNow = use(PhoneLayoutContext).isPhone;
  const [held, setHeld] = useState({ isOpen, isPhone: isPhoneNow });
  if (isOpen !== held.isOpen) {
    setHeld({ isOpen, isPhone: isOpen ? isPhoneNow : held.isPhone });
  }
  const isPhone = isOpen && !held.isOpen ? isPhoneNow : held.isPhone;
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const holdsOpen = isDismissDisabled || !isDismissable;
  // What the modal's frame gives its contents: where it stands, whether it may be dismissed, and
  // none of what it was opened from.
  const inside = (
    renderProps: ModalRenderProps & { defaultChildren: ReactNode },
    where: 'center' | 'right' | 'sheet',
  ) => (
    <DialogPlacementContext value={where}>
      <DismissDisabledContext value={isDismissDisabled}>
        {/* What the modal was opened from does not reach into it: a `Separator` or a
          `ToggleGroup` in a modal opened from a `Toolbar` takes its own orientation. */}
        <OverlayContextBoundary>
          {typeof children === 'function' ? children(renderProps) : children}
        </OverlayContextBoundary>
      </DismissDisabledContext>
    </DialogPlacementContext>
  );
  if (isPhone) {
    // The sheet takes its open state from the `DialogTrigger` around it, as from the `SheetTrigger`
    // its documentation shows: React Aria's `SheetOverlay` reads the trigger's state context, and
    // `SheetTrigger` is a `DialogTrigger` with a `PressResponder` that keeps the trigger unpressed.
    // That is its implementation (`Sheet.mjs`, 1.23.0), not its documented API: check it again on
    // every upgrade.
    const sheet = dialogSheetStyles();
    return (
      <SheetOverlay
        isOpen={rest.isOpen}
        defaultOpen={rest.defaultOpen}
        onOpenChange={rest.onOpenChange}
        shouldCloseOnInteractOutside={rest.shouldCloseOnInteractOutside}
        preventDismissal={holdsOpen}
        className={sheet.overlay()}
      >
        {/* The page dims as the sheet slides up, and lightens again as it is swiped away. */}
        <SheetBackdrop
          swipeAnimation='patina-sheet-backdrop'
          className={sheet.backdrop()}
        />
        <Sheet overscrollPadding className={sheet.sheet()}>
          {(renderProps) => (
            <SheetFocusGate isEntering={renderProps.isEntering}>
              {inside(renderProps, 'sheet')}
            </SheetFocusGate>
          )}
        </Sheet>
      </SheetOverlay>
    );
  }
  const styles = dialogStyles({ placement });
  return (
    <ModalOverlay
      {...rest}
      isKeyboardDismissDisabled={holdsOpen}
      isDismissable={!holdsOpen}
      className={styles.overlay()}
    >
      {/* The children (a Dialog) go inside the Modal, not the overlay; the overlay is the scrim. */}
      <Modal className={styles.modal({ className })}>
        {(renderProps) =>
          placement === 'center' ? (
            <>
              <div ref={setScroller} className={styles.scroller()}>
                {inside(renderProps, placement)}
              </div>
              <ScrollBars scroller={scroller} layer='overlay' />
            </>
          ) : (
            inside(renderProps, placement)
          )
        }
      </Modal>
    </ModalOverlay>
  );
};
