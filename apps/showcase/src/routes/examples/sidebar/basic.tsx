import { createFileRoute } from '@tanstack/react-router';

import Example from '../../../pages/components/sidebar/examples/basic.js';

export const Route = createFileRoute('/examples/sidebar/basic')({
  component: Example,
});
