'use client';

import type { ReactNode } from 'react';
import {
  Form as AriaForm,
  type FormProps as AriaFormProps,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';

/**
 * The form's column of fields, then its foot: the message of a rejected submit, directly above the
 * action row, which stands at the end of the line.
 */
export const formStyles = tv({
  slots: {
    root: 'flex min-w-0 flex-col gap-4',
    foot: 'flex flex-col gap-3',
    actions: 'flex flex-wrap items-center justify-end gap-2',
  },
});

export type FormProps = Omit<AriaFormProps, 'onSubmit' | 'className'> & {
  /** Called when the form is submitted and all fields are valid. */
  onSubmit: () => void;
  /**
   * The buttons at the end of the form, such as `FormActions`, or `DialogCancel` and a submit
   * button in a dialog.
   */
  actions?: ReactNode;
  /**
   * The error of a rejected submission, such as an `Alert`, displayed above the actions. Keep it
   * until the next submission.
   */
  errorText?: ReactNode;
  /** Additional class names for layout, such as a width. */
  className?: string;
};

/**
 * A form with its fields in a column, an error and actions. When a field is invalid, its error is
 * displayed, and the first invalid field receives focus.
 */
export const Form = ({
  onSubmit,
  actions,
  errorText,
  className,
  children,
  ...props
}: FormProps) => {
  const styles = formStyles();
  return (
    <AriaForm
      {...props}
      className={styles.root({ className })}
      onSubmit={(event) => {
        event.preventDefault();
        // A dialog's portal stays a descendant in React's event tree, though not in the DOM:
        // submitting a form inside it must never also submit a form behind it.
        event.stopPropagation();
        if (event.target === event.currentTarget) {
          onSubmit();
        }
      }}
    >
      {children}
      {(errorText !== undefined || actions !== undefined) && (
        <div className={styles.foot()}>
          {errorText}
          {actions !== undefined && (
            <div className={styles.actions()}>{actions}</div>
          )}
        </div>
      )}
    </AriaForm>
  );
};
