import { createFileRoute } from '@tanstack/react-router';

import RadioGroupPage from '../../pages/components/radiogroup/component.js';

export const Route = createFileRoute('/components/radiogroup')({
  component: RadioGroupPage,
});
