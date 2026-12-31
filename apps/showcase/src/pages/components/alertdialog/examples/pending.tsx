import { useState } from 'react';

import { Alert, AlertDialog, Button, DialogTrigger } from '@skonkwerks/patina';

const SendInvoice = () => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string>();
  // Every attempt fails after a second, to display the error.
  const send = () => {
    setError(undefined);
    setIsPending(true);
    setTimeout(() => {
      setIsPending(false);
      setError('The mail server did not respond.');
    }, 1000);
  };
  return (
    <DialogTrigger>
      <Button>Send invoice</Button>
      <AlertDialog
        title='Invoice 12'
        closeLabel='Close'
        tone='primary'
        actionLabel='Send'
        cancelLabel='Cancel'
        isPending={isPending}
        errorText={error && <Alert tone='error'>{error}</Alert>}
        onAction={send}
      >
        Send this invoice to Contoso?
      </AlertDialog>
    </DialogTrigger>
  );
};
SendInvoice.displayName = 'SendInvoice';

export default SendInvoice;
