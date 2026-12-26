import { tv } from 'tailwind-variants';

/**
 * A confirmation's parts inside its dialog: the question, then the write's outcome when there is
 * one, then the action row, right-aligned with Cancel first and the action last. In place of other
 * content, the three stand in a column of their own, spaced as a dialog's body spaces them.
 */
export const confirmationStyles = tv({
  slots: {
    inPlace: 'flex flex-col gap-4',
    question: 'text-overlay-foreground text-sm leading-6',
    actions: 'flex justify-end gap-2',
  },
});
