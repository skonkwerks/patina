import type { ComponentType } from 'react';
import source from 'virtual:componentdocs/stepper';

import { stepperDoc } from '../../../lib/docs/stepper.js';
import { ComponentPage } from '../docs/componentpage.js';
import { examplesFrom } from '../docs/examples.js';

const examples = examplesFrom(
  import.meta.glob<ComponentType>('./examples/*.tsx', {
    eager: true,
    import: 'default',
  }),
);

const StepperPage = () => (
  <ComponentPage doc={stepperDoc} source={source} examples={examples} />
);
StepperPage.displayName = 'StepperPage';

export default StepperPage;
