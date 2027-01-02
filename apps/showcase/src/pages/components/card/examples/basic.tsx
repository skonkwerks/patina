import { Card } from '@skonkwerks/patina';

const DeliveryCard = () => (
  <Card
    title='Delivery address'
    description='Used for every order of this customer.'
    className='w-80'
  >
    <p>
      Northwind
      <br />
      12 Harbor Street
      <br />
      Portland, OR 97209
    </p>
  </Card>
);
DeliveryCard.displayName = 'DeliveryCard';

export default DeliveryCard;
