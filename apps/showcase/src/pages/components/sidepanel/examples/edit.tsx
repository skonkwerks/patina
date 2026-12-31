import { useState } from 'react';

import { Button, TextField, useSidePanel } from '@skonkwerks/patina';

type Customer = { id: string; name: string };

const CustomerForm = ({
  customer,
  onSave,
}: {
  customer: Customer;
  onSave: (name: string) => void;
}) => {
  const [name, setName] = useState(customer.name);
  return (
    <div className='flex flex-col items-start gap-4'>
      <TextField label='Name' value={name} onChange={setName} />
      <Button tone='primary' variant='solid' onPress={() => onSave(name)}>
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
  const panel = useSidePanel<Customer>();
  const save = (id: string, name: string) => {
    setCustomers((current) =>
      current.map((customer) => (customer.id === id ? { id, name } : customer)),
    );
    panel.close();
  };
  const edited = panel.surface;
  return (
    <>
      <ul className='flex flex-col gap-2 text-sm'>
        {customers.map((customer) => (
          <li key={customer.id} className='flex items-center gap-4'>
            <span className='w-24'>{customer.name}</span>
            <Button
              size='sm'
              aria-label={`Edit ${customer.name}`}
              aria-expanded={edited?.id === customer.id}
              aria-controls={panel.panelId}
              onPress={(event) =>
                panel.open(customer, {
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
        edited === null ? null : (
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
