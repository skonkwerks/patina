'use client';

import { use, useEffect, useRef, useState } from 'react';
import { OverlayTriggerStateContext } from 'react-aria-components';

import { Button } from '../../aria/button/index.js';
import { Dialog, DialogCancel } from '../../aria/dialog/index.js';
import { useMessages } from '../../internal/messages.js';
import { Alert } from '../alert/index.js';
import {
  MaskPainter,
  type MaskPainterPictureProps,
  type PaintedMask,
} from './component.js';
import { maskPainterDialogStyles } from './styles.js';

export type DialogContentProps = MaskPainterPictureProps & {
  /** The title of the dialog, which is also the accessible name of the painting area. */
  title: string;
  /** The accessible name of the close button. */
  closeLabel: string;
  /** The label of the button that closes the dialog without a result. */
  cancelLabel: string;
  /** The label of the button that completes the mask, such as "Done". */
  doneLabel: string;
  /** Called with the mask as a PNG when the user completes it. The dialog then closes. */
  onDone: (mask: Blob) => void;
};

type BodyProps = Omit<DialogContentProps, 'closeLabel'> & { close: () => void };

/** One picture's painter and the buttons under it: another picture has nothing painted to complete. */
const Body = ({
  title,
  cancelLabel,
  doneLabel,
  onDone,
  close,
  ...painter
}: BodyProps) => {
  const words = useMessages().maskPainter;
  const styles = maskPainterDialogStyles();
  const [mask, setMask] = useState<PaintedMask>();
  const [isPending, setIsPending] = useState(false);
  const [hasError, setHasError] = useState(false);
  // Read once the mask is encoded: a dialog closed meanwhile, which may still be leaving the page,
  // was canceled.
  const isOverlayOpen = use(OverlayTriggerStateContext)?.isOpen ?? true;
  const isOpen = useRef(false);
  useEffect(() => {
    isOpen.current = isOverlayOpen;
    return () => {
      isOpen.current = false;
    };
  }, [isOverlayOpen]);

  const complete = async (painted: PaintedMask) => {
    setIsPending(true);
    setHasError(false);
    const blob = await painted.toBlob().catch(() => undefined);
    if (!isOpen.current) {
      return;
    }
    setIsPending(false);
    if (blob === undefined) {
      setHasError(true);
      painter.onError?.();
      return;
    }
    onDone(blob);
    close();
  };

  return (
    <>
      {/* Nothing more is painted once the mask is on its way: it would be lost. */}
      <div inert={isPending} className={styles.painterBox()}>
        <MaskPainter
          {...painter}
          aria-label={title}
          onChange={setMask}
          className={styles.painter()}
        />
      </div>
      {hasError && <Alert tone='error'>{words.saveErrorText}</Alert>}
      <div className={styles.actions()}>
        <DialogCancel>{cancelLabel}</DialogCancel>
        <Button
          variant='solid'
          tone='primary'
          isPending={isPending}
          disabledReason={
            mask === undefined || mask.isEmpty ? words.emptyReason : undefined
          }
          onPress={() => {
            if (mask) {
              void complete(mask);
            }
          }}
        >
          {doneLabel}
        </Button>
      </div>
    </>
  );
};
Body.displayName = 'MaskPainterDialogBody';

/**
 * A sidecar of `MaskPainterDialog`, private to the family: what the dialog holds while it is open.
 * It is mounted each time the dialog opens, so each opening starts from the mask it is given.
 */
const C = ({ closeLabel, ...body }: DialogContentProps) => (
  <Dialog
    title={body.title}
    closeLabel={closeLabel}
    className={maskPainterDialogStyles().dialog()}
  >
    {({ close }) => <Body key={body.src} {...body} close={close} />}
  </Dialog>
);

C.displayName = 'MaskPainterDialogContent';
export default C;
