import { createFileRoute } from '@tanstack/react-router';

import CodeBlockPage from '../../pages/components/codeblock/component.js';

export const Route = createFileRoute('/components/codeblock')({
  component: CodeBlockPage,
});
