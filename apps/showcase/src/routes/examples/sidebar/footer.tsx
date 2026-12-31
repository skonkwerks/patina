import { createFileRoute } from '@tanstack/react-router';

import Example from '../../../pages/components/sidebar/examples/footer.js';

export const Route = createFileRoute('/examples/sidebar/footer')({
  component: Example,
});
