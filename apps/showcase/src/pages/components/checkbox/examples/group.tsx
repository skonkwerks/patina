import { Checkbox, CheckboxGroup } from '@skonkwerks/patina';

const Channels = () => (
  <CheckboxGroup label='Notifications' defaultValue={['email']}>
    <Checkbox value='email'>Email</Checkbox>
    <Checkbox value='sms'>Text message</Checkbox>
    <Checkbox value='push'>Push notification</Checkbox>
  </CheckboxGroup>
);
Channels.displayName = 'Channels';

export default Channels;
