import { createFileRoute } from '@tanstack/react-router';

import Example from '../../../pages/components/appshell/examples/basic.js';

export const Route = createFileRoute('/examples/appshell/basic')({
  component: Example,
});
