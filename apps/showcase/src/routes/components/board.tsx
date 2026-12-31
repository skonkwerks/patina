import { createFileRoute } from '@tanstack/react-router';

import BoardPage from '../../pages/components/board/component.js';

export const Route = createFileRoute('/components/board')({
  component: BoardPage,
});
