import { Alert } from '@skonkwerks/patina';

const Alerts = () => (
  <div className='flex flex-col gap-3'>
    <Alert>Orders are updated every hour.</Alert>
    <Alert tone='success'>The order was sent.</Alert>
    <Alert tone='warning' title='Low stock'>
      Two products are almost sold out.
    </Alert>
    <Alert tone='error' title='Payment failed'>
      The card was declined.
    </Alert>
  </div>
);
Alerts.displayName = 'Alerts';

export default Alerts;
