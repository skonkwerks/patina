'use client';

import { Text } from 'react-aria-components';

import { Button } from '../../aria/button/index.js';
import { useIsDismissDisabled } from '../../aria/dialog/context.js';
import { DialogCancel } from '../../aria/dialog/index.js';
import InPlace from './inplace.js';
import type { Question } from './question.js';
import { confirmationStyles } from './styles.js';

export type ConfirmationProps = Question &
  (
    | {
        onCancel?: undefined;
        isPending?: undefined;
      }
    | {
        /**
         * Called when the user cancels, for a confirmation that temporarily replaces other content
         * of a dialog. Without it, canceling closes the surrounding dialog.
         */
        onCancel: () => void;
        /**
         * Whether the action is running, when `onCancel` is set. The confirm button displays a
         * progress indicator, and the confirmation cannot be canceled. Without `onCancel`, set
         * `isDismissDisabled` on the `DialogModal` instead.
         */
        isPending?: boolean;
      }
  );

/**
 * The question and buttons of an `AlertDialog`, for use inside an existing `Dialog`.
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
