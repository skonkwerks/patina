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
  /** The dialog's width class, when the default (`max-w-md`) does not fit what it shows. */
  className?: string;
  /**
   * Where the modal stands; the call site chooses. `center` (the default): as large as its content
   * needs, up to 90% of the window's height, scrolling past that. `right`: the modal drawer, the
   * window's full height at the right edge, with the same set width (which `className` may change
   * for what it shows) and its title and close control fixed over a body that scrolls. It is for a
   * short, self-contained task whose content is tall, or a set of fields about one thing, where
   * nothing behind it needs to stay usable; a long form belongs on a page, never in a modal. Both
   * placements keep every rule of a dialog.
   */
  placement?: 'center' | 'right';
  /**
   * While true, nothing dismisses the dialog: not Escape, not the scrim, not the close control, not `DialogCancel`.
   * Set it while a write started from the dialog is pending, so its outcome always lands in the dialog.
   */
  isDismissDisabled?: boolean;
  /**
   * Whether Escape and a press on the scrim close the dialog (the default). Set it to `false` for a
   * dialog that holds work the person would lose by closing it: then only its close control,
   * `DialogCancel`, or its own submit closes it, never an accidental Escape or click outside.
   */
  isDismissable?: boolean;
};

/**
 * The modal frame around a `Dialog`: a scrim and a surface, centered or at the right edge
 * (`placement`), closed by Escape, a press on the scrim, the close control, or `DialogCancel`; one
 * that is not `isDismissable` only by the last two, and none while `isDismissDisabled`. On a phone,
 * in an app laid out for one (`AppShell`'s `hasPhoneLayout`), whatever its `placement`, it is React
 * Aria's `Sheet` instead: it slides up from the bottom over the dimmed page, as tall as its content
 * up to near the window's top, with a grab handle, and also closes when swiped down; nothing closes
 * one that may not be dismissed. Its width class does not apply there: the sheet is the window's
 * width. It keeps the shape it opened in until it closes, so turning the phone, or resizing the
 * window across a tablet's width, never mounts it anew and loses what the person typed in it. Everything
 * under it is inert, an open side panel included, and the focus returns to its opener when it
 * closes. A modal never opens another modal over itself: a confirmation a dialog needs is a step
 * inside it.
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
