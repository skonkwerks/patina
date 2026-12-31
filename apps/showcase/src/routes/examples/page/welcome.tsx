import { createFileRoute } from '@tanstack/react-router';

import Example from '../../../pages/components/page/examples/welcome.js';

export const Route = createFileRoute('/examples/page/welcome')({
  component: Example,
});
