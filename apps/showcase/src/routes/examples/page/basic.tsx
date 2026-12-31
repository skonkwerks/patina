import { createFileRoute } from '@tanstack/react-router';

import Example from '../../../pages/components/page/examples/basic.js';

export const Route = createFileRoute('/examples/page/basic')({
  component: Example,
});
