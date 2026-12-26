import { Text } from 'react-aria-components';

import { Button } from '../../aria/button/index.js';
import { DialogCancel, useIsDismissDisabled } from '../../aria/dialog/index.js';
import InPlace from './inplace.js';
import type { Question } from './question.js';
import { confirmationStyles } from './styles.js';

export type ConfirmationProps = Question &
  (
    | {
        /** Left out: the confirmation is its dialog's content, and Cancel closes the dialog. */
        onCancel?: undefined;
        isPending?: undefined;
      }
    | {
        /**
         * Given: the question stands in place of other content inside a dialog that goes on, such
         * as a viewer's Delete in place of its details. Cancel calls it and closes nothing, as
         * Escape does while the focus is in the question; the app then shows what the question
         * stood for.
         */
        onCancel: () => void;
        /**
         * The confirmed write is running, from this prop alone, not from the dialog around it: the
         * action shows the pending spinner and ignores presses, and Cancel and Escape do nothing.
         * The app also holds the dialog around it while the write runs, as for any write started
         * from a dialog, so its outcome lands there: `isDismissDisabled` on its `DialogModal`, or
         * `MediaViewerDialog`'s `isPending`.
         */
        isPending?: boolean;
      }
  );

/**
 * The confirmation itself, the piece every confirmation is made of: the question, the write's
 * outcome, and Cancel and the action in an action row. `AlertDialog` is this piece in a modal of
 * its own; a dialog that goes on in the same modal once the person has confirmed, such as one that
 * then shows a new secret where the question stood, renders this piece inside its own `Dialog`.
 * There the pending state is stated once, on the `DialogModal` around it, as `isDismissDisabled`:
 * while the write runs, the modal holds itself open and disables Cancel, and the action reads the
 * same fact and shows the pending spinner and ignores presses.
 *
 * Given `onCancel`, it is a question in place of other content inside a dialog that goes on, which
 * asks without a modal over it: the dialog's own writes are not its own, so its pending state is
 * `isPending` alone, and Cancel and Escape answer it without closing the dialog.
 */
export const Confirmation = (props: ConfirmationProps) => {
  const isDismissDisabled = useIsDismissDisabled();
  const styles = confirmationStyles();
  if (props.onCancel !== undefined) {
    return (
      <InPlace
        {...props}
        onCancel={props.onCancel}
        isPending={props.isPending ?? false}
      />
    );
  }
  const { children, cancelLabel, actionLabel, tone, onAction, errorText } =
    props;
  return (
    <>
      {/* The description slot: in an alert dialog React Aria makes it the dialog's description. */}
      <Text slot='description' elementType='p' className={styles.question()}>
        {children}
      </Text>
      {errorText}
      <div className={styles.actions()}>
        <DialogCancel autoFocus={tone === 'destructive'}>
          {cancelLabel}
        </DialogCancel>
        <Button
          variant='solid'
          tone={tone}
          isPending={isDismissDisabled}
          autoFocus={tone === 'primary'}
          onPress={onAction}
        >
          {actionLabel}
        </Button>
      </div>
    </>
  );
};
