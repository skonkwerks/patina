import {
  IconBrandGithub,
  IconLayoutGrid,
  IconRocket,
} from '@tabler/icons-react';

import { Link, LinkButton } from '@skonkwerks/patina';

import InstallCommand from './installcommand.js';

const icon = 'size-5';

/** The page's opening: the pitch, the ways in, and the install commands. */
const C = () => (
  <section aria-label='Introduction' className='flex max-w-3xl flex-col gap-6'>
    <p className='text-canvas-foreground text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl'>
      Components that are accessible from the start, and look like your app.
    </p>
    <p className='text-canvas-foreground-muted text-lg leading-8 text-pretty'>
      Patina is built on{' '}
      <Link href='https://react-spectrum.adobe.com/react-aria/'>
        React Aria Components
      </Link>
      , so keyboard use, focus and screen readers work everywhere, and styled
      with <Link href='https://tailwindcss.com'>Tailwind CSS</Link> through a
      handful of color tokens your theme defines. Everything on this site, the
      sidebar included, is Patina.
    </p>
    <div className='flex flex-wrap gap-3'>
      <LinkButton href='/tracker' variant='solid' tone='primary' size='lg'>
        <IconRocket aria-hidden className={icon} />
        Try the sample app
      </LinkButton>
      <LinkButton href='/components' size='lg'>
        <IconLayoutGrid aria-hidden className={icon} />
        Browse the components
      </LinkButton>
      <LinkButton
        href='https://github.com/skonkwerks/patina'
        variant='ghost'
        size='lg'
      >
        <IconBrandGithub aria-hidden className={icon} />
        Source on GitHub
      </LinkButton>
    </div>
    <InstallCommand />
  </section>
);
C.displayName = 'Hero';

export default C;
