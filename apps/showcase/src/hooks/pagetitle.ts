import { useRouterState } from '@tanstack/react-router';
import { useEffect } from 'react';

import { pageHead } from '../lib/pagehead.js';

/** Keeps the document's title the current page's, as the build gives it to the page opened first. */
export const usePageTitle = () => {
  const { title } = pageHead(
    useRouterState({ select: (state) => state.location.pathname }),
  );
  useEffect(() => {
    document.title = title;
  }, [title]);
};
