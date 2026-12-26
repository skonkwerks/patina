import type { ReactNode } from 'react';

/**
 * What every confirmation asks and does, in a dialog of its own or in place: the props
 * `Confirmation` and `AlertDialog` share. Private to the family.
 */
export type Question = {
  /** The one question, such as "Are you sure you want to delete this project?". */
  children: ReactNode;
  /**
   * The text of the button that dismisses the question: "Cancel", or "No" when the question is
   * whether to cancel something.
   */
  cancelLabel: string;
  /**
   * The text of the button that confirms, such as "Yes", or the action's own verb for an action
   * with a consequence.
   */
  actionLabel: string;
  /**
   * What confirming does. `destructive`: it takes something away or ends it; the action is drawn
   * destructive and the focus starts on Cancel, so Enter pressed at once dismisses rather than
   * destroys. `primary`: it takes nothing away but has a consequence the question states; the
   * action is drawn primary and the focus starts on it.
   */
  tone: 'destructive' | 'primary';
  /** Confirms: starts the write. */
  onAction: () => void;
  /**
   * The outcome of the last confirmed write, directly above the action row, as `Form`'s
   * `errorText`: a node, so the app passes its own notice, such as an error `Alert` saying why the
   * write failed (with a second paragraph on what confirming again does, after a conflict), or a
   * warning `Alert` that a request whose answer was lost is kept to be sent again. It stays until
   * the app clears it, so the action row never moves under the pointer; confirming again retries
   * the write. The confirmation adds no live region of its own: the notice announces itself, as an
   * `Alert` does.
   */
  errorText?: ReactNode;
};
