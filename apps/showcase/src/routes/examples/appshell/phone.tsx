import { createFileRoute } from '@tanstack/react-router';

import Example from '../../../pages/components/appshell/examples/phone.js';

export const Route = createFileRoute('/examples/appshell/phone')({
  component: Example,
});
