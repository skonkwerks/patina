'use client';

import { useEffectEvent, useId, useLayoutEffect, useRef } from 'react';

import { Button } from '../../aria/button/index.js';
import type { Question } from './question.js';
import { confirmationStyles } from './styles.js';

type InPlaceProps = Question & {
  /** `ConfirmationProps.onCancel`. */
  onCancel: () => void;
  /** `ConfirmationProps.isPending`, false when it is left out. */
  isPending: boolean;
};

/**
 * A sidecar of `Confirmation`, private to the family: the question in place of other content inside
 * a dialog that goes on. It is a group named by its question, so moving into it says what is asked,
 * and it stands in the dialog's own Tab order. Escape while the focus is in it is Cancel, and goes
 * no further, so the dialog around it stays open. While `isPending`, Cancel and Escape do nothing.
 *
 * It moves the focus in as it appears (to Cancel when the action is destructive, so Enter pressed
 * at once dismisses, to the action otherwise), and gives it back as it goes, if the focus is still
 * in it, once the commit that removes it is done: to what had the focus as it came, such as the
 * control that asked, shown again with the content the question stood for; or, when that is gone or
 * takes no focus (still hidden, or inert behind the modal), to the dialog itself, which takes the
 * focus without being a Tab stop. It does both itself: React Aria's `FocusScope` restores the focus
 * as an overlay in a portal needs, so it turns Tab out of the scope to the neighbors of the control
 * that asked, and, when that control is gone, gives the focus to the opener of the modal behind,
 * which the modal keeps inert.
 */
const C = ({
  children,
  cancelLabel,
  actionLabel,
  tone,
  onAction,
  errorText,
  onCancel,
  isPending,
}: InPlaceProps) => {
  const questionId = useId();
  const styles = confirmationStyles();
  const group = useRef<HTMLDivElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  // What had the focus as the question came, read and written in the effect only.
  const before = useRef<Element | null>(null);

  // The control the focus moves to as the question appears, read when it appears.
  const focusIn = useEffectEvent(() =>
    (tone === 'destructive' ? cancel : action).current?.focus(),
  );
  // As the question appears, before the browser paints, the setup notes what has the focus and
  // moves the focus in. As it goes, the cleanup notes whether it held the focus, and gives it back
  // once the commit is done.
  useLayoutEffect(() => {
    const element = group.current;
    if (!element) {
      return;
    }
    const document = element.ownerDocument;
    // In development, Strict Mode runs this setup a second time, with the focus already in the
    // question: the first reading stands.
    if (!element.contains(document.activeElement)) {
      before.current = document.activeElement;
    }
    const opener = before.current;
    focusIn();
    return () => {
      // Runs as the question is removed, before it leaves the page, while it may still hold the
      // focus. The focus moved on elsewhere, on purpose: it stays there. (React DOM puts back,
      // after its commit, a focus still in the document, so it would stay in any case; this says so
      // without leaning on that.)
      if (!element.contains(document.activeElement)) {
        return;
      }
      // Read while the question is still in the dialog.
      const dialog = element.closest<HTMLElement>(
        '[role="dialog"], [role="alertdialog"]',
      );
      // After the commit, once the content the question stood for has been shown again or removed
      // with it, which may come later in the same commit: a control shown again takes the focus,
      // and one removed does not leave it on the body.
      queueMicrotask(() => {
        const active = document.activeElement;
        // Something gave the focus meanwhile, such as the app: it stays there.
        if (active !== null && active !== document.body) {
          return;
        }
        if (
          opener instanceof HTMLElement &&
          opener !== document.body &&
          opener.isConnected
        ) {
          opener.focus();
        }
        // What had the focus is gone, or takes none (still hidden, or inert behind the modal).
        if (document.activeElement === document.body && dialog?.isConnected) {
          dialog.focus();
        }
      });
    };
  }, []);

  return (
    <div
      ref={group}
      role='group'
      aria-labelledby={questionId}
      className={styles.inPlace()}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') {
          return;
        }
        // The question's while the focus is in it: the dialog around it does not see it.
        event.stopPropagation();
        event.preventDefault();
        if (!isPending) {
          onCancel();
        }
      }}
    >
      <p id={questionId} className={styles.question()}>
        {children}
      </p>
      {errorText}
      <div className={styles.actions()}>
        <Button ref={cancel} isDisabled={isPending} onPress={onCancel}>
          {cancelLabel}
        </Button>
        <Button
          ref={action}
          variant='solid'
          tone={tone}
          isPending={isPending}
          onPress={onAction}
        >
          {actionLabel}
        </Button>
      </div>
    </div>
  );
};

C.displayName = 'ConfirmationInPlace';
export default C;
