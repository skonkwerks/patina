import { useState } from 'react';

import {
  Button,
  TextField,
  useSidePanel,
  useSidePanelHold,
} from '@skonkwerks/patina';

type Customer = { id: string; name: string };

const CustomerForm = ({
  customer,
  onSave,
}: {
  customer: Customer;
  onSave: (name: string) => void;
}) => {
  const [name, setName] = useState(customer.name);
  const [isSaving, setIsSaving] = useState(false);
  useSidePanelHold(isSaving);
  const save = () => {
    setIsSaving(true);
    // An application sends the request here.
    setTimeout(() => onSave(name), 1000);
  };
  return (
    <div className='flex flex-col items-start gap-4'>
      <TextField label='Name' value={name} onChange={setName} />
      <Button
        tone='primary'
        variant='solid'
        isPending={isSaving}
        onPress={save}
      >
        Save
      </Button>
    </div>
  );
};
CustomerForm.displayName = 'CustomerForm';

const CustomerList = () => {
  const [customers, setCustomers] = useState<Customer[]>([
    { id: 'c1', name: 'Contoso' },
    { id: 'c2', name: 'Fabrikam' },
  ]);
  const panel = useSidePanel<string>();
  const save = (id: string, name: string) => {
    setCustomers((current) =>
      current.map((customer) => (customer.id === id ? { id, name } : customer)),
    );
    panel.close();
  };
  const edited = customers.find(({ id }) => id === panel.surface);
  return (
    <>
      <ul className='flex flex-col gap-2 text-sm'>
        {customers.map((customer) => (
          <li key={customer.id} className='flex items-center gap-4'>
            <span className='w-24'>{customer.name}</span>
            <Button
              size='sm'
              aria-label={`Edit ${customer.name}`}
              aria-expanded={panel.surface === customer.id}
              aria-controls={panel.panelId}
              disabledReason={
                panel.isHeld ? 'Wait until the customer is saved' : undefined
              }
              onPress={(event) =>
                panel.toggle(customer.id, {
                  title: `Edit ${customer.name}`,
                  trigger: event.target,
                })
              }
            >
              Edit
            </Button>
          </li>
        ))}
      </ul>
      {panel.render(
        edited && (
          <CustomerForm
            key={edited.id}
            customer={edited}
            onSave={(name) => save(edited.id, name)}
          />
        ),
      )}
    </>
  );
};
CustomerList.displayName = 'CustomerList';

export default CustomerList;
