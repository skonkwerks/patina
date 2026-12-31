import { IconX } from '@tabler/icons-react';
import { type ReactNode, use, useEffect, useRef, useState } from 'react';
import {
  Dialog as AriaDialog,
  type DialogProps as AriaDialogProps,
  Heading,
  SheetContent,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

import { focusPageHeading } from '../../header/index.js';
import { ScrollBars } from '../../scrollbars/bars.js';
import { IconButton } from '../iconbutton/index.js';
import { DialogPlacementContext, DismissDisabledContext } from './context.js';

export const dialogStyles = tv({
  slots: {
    overlay: 'bg-scrim fixed inset-0 z-50 flex',
    modal:
      'bg-overlay border-overlay-border text-overlay-foreground w-full max-w-md border shadow-xl outline-0',
    // What scrolls in the centered modal, under the scrollbar Patina draws (`ScrollBars`).
    scroller: 'scrollbar-drawn flex min-h-0 flex-1 flex-col overflow-auto',
    dialog: 'flex flex-col outline-0',
    header: 'flex shrink-0 items-start justify-between gap-3',
    // The rest of the dialog's height under the header, when the dialog has a set height (the modal
    // drawer, or a viewer whose call site sets one); as high as its content otherwise.
    body: 'flex min-h-0 flex-1 flex-col gap-4',
    heading: 'min-w-0',
    titleRow: 'flex items-center gap-2',
    // A word longer than the room beside the header's controls, such as a file's name, breaks.
    title:
      'text-overlay-foreground min-w-0 text-lg font-semibold wrap-anywhere',
    description: 'text-overlay-foreground-muted text-sm wrap-anywhere',
    headerActions: '-mt-1 -mr-1 flex shrink-0 items-center gap-1',
    closeIcon: 'h-4 w-4',
  },
  variants: {
    // Where the modal stands. Centered (the default), as large as its content needs up to 90% of
    // the window, the whole dialog scrolling past that. The modal drawer: the window's full height
    // at the right edge, with its title and close control fixed over a body that scrolls.
    placement: {
      center: {
        overlay: 'items-center justify-center p-4',
        modal: 'relative flex max-h-[90vh] flex-col overflow-hidden rounded-lg',
        dialog: 'gap-4 p-5',
      },
      right: {
        overlay: 'items-stretch justify-end',
        modal:
          'flex h-full max-h-full flex-col overflow-hidden border-y-0 border-e-0',
        dialog: 'relative min-h-0 flex-1',
        header: 'border-overlay-border border-b p-5',
        body: 'scrollbar-drawn overflow-auto p-5',
      },
      // A sheet on a phone, which keeps the browser's own scrollbar, a touch screen's: under the grab handle, the dialog scrolls inside the sheet once the
      // sheet is fully up (React Aria's `data-expanded`), and keeps clear of the home indicator
      // and, while it is open, the keyboard.
      sheet: {
        dialog:
          'box-border h-full gap-4 overflow-hidden px-5 pt-2 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px)+var(--sheet-scroll-padding-y,0px))] group-data-[expanded]/sheet:overflow-y-auto',
      },
    },
  },
  defaultVariants: { placement: 'center' },
});

/**
 * The sheet a modal dialog is on a phone: the overlay that holds it, the page dimmed behind it (the
 * dimming follows the sheet as it slides, through the `patina-sheet-backdrop` animation the
 * stylesheet defines), and the sheet, the window's width with rounded top corners, as tall as its
 * dialog up to near the window's top. The grab handle at its top says it can be swiped down.
 */
export const dialogSheetStyles = tv({
  slots: {
    overlay: 'group/sheet z-50',
    backdrop: "data-[stack-index='0']:bg-scrim",
    sheet:
      // Its box is its content's: React Aria pads it far past the window's bottom so it seems to
      // continue as it is swiped, and that padding must not count against its height.
      'bg-overlay border-overlay-border text-overlay-foreground box-content max-h-[calc(100%-2rem)] w-full overflow-clip rounded-t-3xl border-x border-t shadow-xl outline-0 will-change-transform',
    handle: 'bg-overlay-foreground/25 mx-auto h-1.5 w-10 shrink-0 rounded-full',
  },
});

/** Connects a modal to its opener so React Aria owns focus restoration and trigger semantics. */
export { DialogTrigger } from 'react-aria-components';

/** How a write started from a dialog closes it. */
export type DialogCloseOptions = {
  /**
   * The write removed the control that opened the dialog (a day archived through its own menu, a
   * row deleted through its own Delete), so the focus goes to the page's heading once the dialog
   * has gone, not back to that control.
   */
  isOpenerRemoved?: boolean;
};

/** What a dialog's content is given: React Aria's `close`, which also takes how the write ended. */
export type DialogRenderProps = {
  /**
   * Closes the dialog: React Aria's `close`, given `{ isOpenerRemoved: true }` when the write
   * removed the control that opened it.
   */
  close: (options?: DialogCloseOptions) => void;
};

export type DialogProps = Omit<AriaDialogProps, 'className' | 'children'> & {
  /** The dialog's title, rendered as its accessible name. */
  title: string;
  /** One short line under the title, as a page header has: when it started, what it belongs to. */
  description?: string;
  /** Accessible name of the icon-only close control, such as the vocabulary's word for Close. */
  closeLabel: string;
  /** What sits in the header between the title and the close control, such as a viewer's place in its set. */
  headerContent?: ReactNode;
  /** Controls beside the close control, before it, such as a viewer's Full screen. */
  headerActions?: ReactNode;
  /**
   * Layout only: the dialog's content inside its modal; the modal's width is `DialogModal`'s
   * `className`.
   */
  className?: string;
  /**
   * The content, or a function given `close` for content that closes the dialog itself, with
   * `{ isOpenerRemoved: true }` when its write removed the control that opened it.
   */
  children?: ReactNode | ((renderProps: DialogRenderProps) => ReactNode);
};

/**
 * A dialog's content: title plus children, on an overlay surface. Use inside `DialogModal`. The
 * focus returns to the dialog's opener when it closes; a write that removes its opener closes the
 * dialog with `close({ isOpenerRemoved: true })`, and the dialog gives the focus to the page's
 * heading once it has gone (`focusPageHeading`), so the focus never falls to the document.
 *
 * While the modal is open, React Aria keeps the page inert, so the heading can take the focus only
 * once the modal has gone. This relies on how React and React Aria order the modal's leaving, not
 * on a documented API (react-aria 3.54.0, react-dom 19.2.8):
 *
 * - React Aria makes the page inert in `useModalOverlay`'s passive effect (`ariaHideOutside` with
 *   `shouldUseInert`), which runs in `ModalOverlay`, an ancestor of the dialog. React runs the
 *   passive cleanups of a removed tree parent before child, so the page is no longer inert when
 *   the dialog's cleanup runs, whether the dialog was closed or left with the row that held it.
 * - `FocusScope` gives the focus back to the opener in the next frame, and only if it finds the
 *   focus on the body then, so it leaves the heading alone.
 *
 * Check both on every React Aria or React upgrade: the `RemovesItsOpener` stories of `Dialog` and
 * `AlertDialog`, and `AlertDialog`'s `ClosesBeforeTheRowLeaves`, confirm a removal and expect the
 * heading to hold the focus.
 */
export const Dialog = ({
  title,
  description,
  closeLabel,
  headerContent,
  headerActions,
  className,
  children,
  ...rest
}: DialogProps) => {
  const isDismissDisabled = use(DismissDisabledContext);
  const placement = use(DialogPlacementContext);
  const styles = dialogStyles({ placement });
  // On a phone the dialog is the sheet's content, React Aria's dialog that the sheet slides by.
  const Root = placement === 'sheet' ? SheetContent : AriaDialog;
  // The drawer's body, which scrolls under its header.
  const [body, setBody] = useState<HTMLDivElement | null>(null);
  // What the write did, recorded by its `close` and read once as the dialog leaves; nothing
  // renders from it, and a new opening mounts a new dialog.
  const isOpenerRemoved = useRef(false);
  useEffect(
    () => () => {
      if (isOpenerRemoved.current) {
        focusPageHeading();
      }
    },
    [],
  );
  return (
    <Root {...rest} className={styles.dialog({ className })}>
      {(renderProps) => (
        <>
          {placement === 'sheet' && (
            <div aria-hidden className={dialogSheetStyles().handle()} />
          )}
          <div className={styles.header()}>
            <div className={styles.heading()}>
              <div className={styles.titleRow()}>
                <Heading slot='title' className={styles.title()}>
                  {title}
                </Heading>
              </div>
              {description && (
                <p className={styles.description()}>{description}</p>
              )}
            </div>
            {headerContent}
            <div className={styles.headerActions()}>
              {headerActions}
              <IconButton
                size='sm'
                radius='full'
                aria-label={closeLabel}
                onPress={renderProps.close}
                isDisabled={isDismissDisabled}
              >
                <IconX aria-hidden className={styles.closeIcon()} />
              </IconButton>
            </div>
          </div>
          <div ref={setBody} className={styles.body()}>
            {typeof children === 'function'
              ? children({
                  close: (options) => {
                    isOpenerRemoved.current = options?.isOpenerRemoved ?? false;
                    renderProps.close();
                  },
                })
              : children}
          </div>
          {placement === 'right' && (
            <ScrollBars scroller={body} layer='overlay' />
          )}
        </>
      )}
    </Root>
  );
};
