import { createFileRoute } from '@tanstack/react-router';

import TextFieldPage from '../../pages/components/textfield/component.js';

export const Route = createFileRoute('/components/textfield')({
  component: TextFieldPage,
});
