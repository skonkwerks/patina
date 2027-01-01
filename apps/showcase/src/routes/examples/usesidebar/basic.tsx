import { createFileRoute } from '@tanstack/react-router';

import Example from '../../../pages/components/usesidebar/examples/basic.js';

export const Route = createFileRoute('/examples/usesidebar/basic')({
  component: Example,
});
