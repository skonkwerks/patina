import { use } from 'react';

import { Button, type ButtonProps } from '../button/index.js';
import { DismissDisabledContext } from './context.js';

export type DialogCancelProps = Omit<ButtonProps, 'slot'>;

/**
 * The dialog's Cancel button: it closes the dialog, and it is disabled whenever the dialog may not be
 * dismissed, under the same rule as Escape and the close control.
 */
export const DialogCancel = (props: DialogCancelProps) => {
  const isDismissDisabled = use(DismissDisabledContext);
  return (
    <Button
      {...props}
      slot='close'
      isDisabled={isDismissDisabled || props.isDisabled}
    />
  );
};
