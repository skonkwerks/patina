import {
  Disclosure,
  DisclosureGroup,
  DisclosureHeader,
  DisclosurePanel,
} from '@skonkwerks/patina';

const Questions = () => (
  <DisclosureGroup defaultExpandedKeys={['returns']}>
    <Disclosure id='returns'>
      <DisclosureHeader level={4}>Returns</DisclosureHeader>
      <DisclosurePanel>
        <p className='text-sm'>Items can be returned within 30 days.</p>
      </DisclosurePanel>
    </Disclosure>
    <Disclosure id='payment'>
      <DisclosureHeader level={4}>Payment</DisclosureHeader>
      <DisclosurePanel>
        <p className='text-sm'>Invoices are due within 14 days.</p>
      </DisclosurePanel>
    </Disclosure>
  </DisclosureGroup>
);
Questions.displayName = 'Questions';

export default Questions;
