import { Radio, RadioGroup } from '@skonkwerks/patina';

const Delivery = () => (
  <RadioGroup label='Delivery' defaultValue='standard'>
    <Radio value='standard' description='Three to five days.'>
      Standard
    </Radio>
    <Radio value='express' description='The next working day.'>
      Express
    </Radio>
  </RadioGroup>
);
Delivery.displayName = 'Delivery';

export default Delivery;
