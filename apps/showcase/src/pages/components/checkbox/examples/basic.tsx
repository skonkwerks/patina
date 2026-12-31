import { Checkbox } from '@skonkwerks/patina';

const Newsletter = () => (
  <Checkbox description='One message per month.'>
    Subscribe to the newsletter
  </Checkbox>
);
Newsletter.displayName = 'Newsletter';

export default Newsletter;
