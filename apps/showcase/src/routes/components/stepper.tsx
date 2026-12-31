import { createFileRoute } from '@tanstack/react-router';

import StepperPage from '../../pages/components/stepper/component.js';

export const Route = createFileRoute('/components/stepper')({
  component: StepperPage,
});
