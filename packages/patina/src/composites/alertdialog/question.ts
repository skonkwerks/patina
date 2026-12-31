import type { ReactNode } from 'react';

/**
 * What every confirmation asks and does, in a dialog of its own or in place: the props
 * `Confirmation` and `AlertDialog` share. Private to the family.
 */
export type Question = {
  /** The question, such as "Delete this project?". */
  children: ReactNode;
  /** The label of the cancel button. */
  cancelLabel: string;
  /** The label of the confirm button. Use a verb that describes the action, such as "Delete". */
  actionLabel: string;
  /**
   * The type of action. `destructive` displays the confirm button in red and initially focuses the
   * cancel button. `primary` initially focuses the confirm button.
   */
  tone: 'destructive' | 'primary';
  /** Called when the user confirms. */
  onAction: () => void;
  /**
   * An error displayed above the buttons after the action failed, typically an `Alert`. Remove it
   * when the action is retried.
   */
  errorText?: ReactNode;
};
