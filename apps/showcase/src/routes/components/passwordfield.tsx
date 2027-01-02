import { createFileRoute } from '@tanstack/react-router';

import PasswordFieldPage from '../../pages/components/passwordfield/component.js';

export const Route = createFileRoute('/components/passwordfield')({
  component: PasswordFieldPage,
});
