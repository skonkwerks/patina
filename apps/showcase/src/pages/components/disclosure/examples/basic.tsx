import {
  Disclosure,
  DisclosureHeader,
  DisclosurePanel,
} from '@skonkwerks/patina';

const ShippingDetails = () => (
  <Disclosure defaultExpanded>
    <DisclosureHeader level={4}>Shipping</DisclosureHeader>
    <DisclosurePanel>
      <p className='text-sm'>Orders are shipped within two days.</p>
    </DisclosurePanel>
  </Disclosure>
);
ShippingDetails.displayName = 'ShippingDetails';

export default ShippingDetails;
