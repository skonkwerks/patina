import { useState } from 'react';

import { Stepper, TextField } from '@skonkwerks/patina';

const OrderSteps = () => {
  const [step, setStep] = useState('customer');
  const [name, setName] = useState('');
  const steps = [
    { id: 'customer', label: 'Customer' },
    {
      id: 'payment',
      label: 'Payment',
      disabledReason: name.trim() === '' ? 'Enter a customer first' : undefined,
    },
  ];
  return (
    <div className='flex flex-col gap-4'>
      <Stepper
        aria-label='Order steps'
        steps={steps}
        currentStep={step}
        onStepChange={setStep}
      />
      {step === 'customer' ? (
        <TextField label='Customer' value={name} onChange={setName} />
      ) : (
        <p className='text-sm'>Payment for {name}</p>
      )}
    </div>
  );
};
OrderSteps.displayName = 'OrderSteps';

export default OrderSteps;
