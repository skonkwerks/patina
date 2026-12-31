import { useState } from 'react';
import { RouterProvider } from 'react-aria-components';

import {
  NavigationTree,
  NavigationTreeHeader,
  NavigationTreeLink,
  NavigationTreeSection,
} from '@skonkwerks/patina';

const GroupNavigation = () => {
  const [route, setRoute] = useState('/components/actions');
  // An application passes the path and navigation function of its router.
  return (
    <RouterProvider navigate={setRoute}>
      <nav aria-label='Component groups' className='w-60'>
        <NavigationTree aria-label='Component groups' selectedRoute={route}>
          <NavigationTreeSection id='controls'>
            <NavigationTreeHeader>Controls</NavigationTreeHeader>
            <NavigationTreeLink
              id='actions'
              href='/components/actions'
              textValue='Actions'
            >
              Actions
            </NavigationTreeLink>
            <NavigationTreeLink
              id='collections'
              href='/components/collections'
              textValue='Collections'
            >
              Collections
            </NavigationTreeLink>
          </NavigationTreeSection>
          <NavigationTreeSection id='content'>
            <NavigationTreeHeader>Content</NavigationTreeHeader>
            <NavigationTreeLink
              id='media'
              href='/components/media'
              textValue='Media'
            >
              Media
            </NavigationTreeLink>
            <NavigationTreeLink
              id='overlays'
              href='/components/overlays'
              textValue='Overlays'
            >
              Overlays
            </NavigationTreeLink>
          </NavigationTreeSection>
        </NavigationTree>
      </nav>
    </RouterProvider>
  );
};
GroupNavigation.displayName = 'GroupNavigation';

export default GroupNavigation;
