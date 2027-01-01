'use client';

import { use } from 'react';

import { Button, type ButtonProps } from '../button/index.js';
import { DismissDisabledContext } from './context.js';

export type DialogCancelProps = Omit<ButtonProps, 'slot'>;

/**
 * A `Button` that closes the dialog. It is disabled while `isDismissDisabled` is `true`.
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
