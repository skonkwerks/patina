import {
  IconClick,
  IconHome,
  IconLayoutNavbar,
  IconStack2,
  IconTextSize,
} from '@tabler/icons-react';
import { useRouterState } from '@tanstack/react-router';

import {
  NavigationTree,
  NavigationTreeHeader,
  NavigationTreeLink,
  NavigationTreeSection,
} from '@skonkwerks/patina';

const ICON = 'h-5 w-5 shrink-0';

/**
 * A tree of a few of the site's pages, the current one marked. It is an example of the tree a
 * sidebar is made of, framed by a plain element: the shell's sidebar is the page's one navigation
 * landmark, and a page adds none.
 */
const C = () => {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  return (
    <div className='bg-surface border-surface-border w-60 rounded-lg border py-2'>
      <NavigationTree aria-label='Gallery pages' selectedRoute={pathname}>
        <NavigationTreeSection id='start'>
          <NavigationTreeHeader>Start</NavigationTreeHeader>
          <NavigationTreeLink id='home' href='/' textValue='Home'>
            <IconHome aria-hidden className={ICON} />
            Home
          </NavigationTreeLink>
          <NavigationTreeLink
            id='components'
            href='/components'
            textValue='All components'
          >
            <IconStack2 aria-hidden className={ICON} />
            All components
          </NavigationTreeLink>
        </NavigationTreeSection>
        <NavigationTreeSection id='groups'>
          <NavigationTreeHeader>Groups</NavigationTreeHeader>
          <NavigationTreeLink
            id='actions'
            href='/components/actions'
            textValue='Actions'
          >
            <IconClick aria-hidden className={ICON} />
            Actions
          </NavigationTreeLink>
          <NavigationTreeLink
            id='text'
            href='/components/text'
            textValue='Text and numbers'
          >
            <IconTextSize aria-hidden className={ICON} />
            Text and numbers
          </NavigationTreeLink>
          <NavigationTreeLink
            id='navigation'
            href='/components/navigation'
            textValue='Navigation'
          >
            <IconLayoutNavbar aria-hidden className={ICON} />
            Navigation
          </NavigationTreeLink>
        </NavigationTreeSection>
      </NavigationTree>
    </div>
  );
};
C.displayName = 'GalleryNavigation';

export default C;
