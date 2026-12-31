import { Button, showToast } from '@skonkwerks/patina';

const SendInvoice = () => (
  <Button onPress={() => showToast({ title: 'Invoice sent', tone: 'success' })}>
    Send invoice
  </Button>
);
SendInvoice.displayName = 'SendInvoice';

export default SendInvoice;
