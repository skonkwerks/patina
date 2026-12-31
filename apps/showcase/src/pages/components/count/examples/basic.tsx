import { Count } from '@skonkwerks/patina';

const InboxLabel = () => (
  <p className='text-sm'>
    Inbox <Count text='(12)' />
  </p>
);
InboxLabel.displayName = 'InboxLabel';

export default InboxLabel;
