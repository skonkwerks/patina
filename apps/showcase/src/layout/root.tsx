import { Outlet, useRouterState } from '@tanstack/react-router';

import { ExampleWindow } from '../pages/components/docs/examplewindow.js';
import Shell from './shell.js';

/** The site's shell around every page; an example in a frame has its window to itself. */
export const Root = () => {
  const isExample = useRouterState({
    select: (state) => state.location.pathname.startsWith('/examples/'),
  });
  return isExample ? (
    <ExampleWindow>
      <Outlet />
    </ExampleWindow>
  ) : (
    <Shell />
  );
};
Root.displayName = 'Root';
