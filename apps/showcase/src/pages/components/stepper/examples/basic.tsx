import { useState } from 'react';

import { Stepper } from '@skonkwerks/patina';

const steps = [
  { id: 'source', label: 'Source' },
  { id: 'review', label: 'Review' },
  { id: 'confirm', label: 'Confirm' },
];

const ImportSteps = () => {
  const [step, setStep] = useState('source');
  return (
    <Stepper
      aria-label='Import steps'
      steps={steps}
      currentStep={step}
      onStepChange={setStep}
    />
  );
};
ImportSteps.displayName = 'ImportSteps';

export default ImportSteps;
