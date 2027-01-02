import { createFileRoute } from '@tanstack/react-router';

import KeyboardPage from '../../pages/components/keyboard/component.js';

export const Route = createFileRoute('/components/keyboard')({
  component: KeyboardPage,
});
