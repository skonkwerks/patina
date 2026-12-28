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
    <p className='text-canvas-foreground text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl'>
      React Aria, refined.
    </p>
    <p className='text-canvas-foreground-muted text-lg leading-8 text-pretty'>
      Beautifully crafted React components built on the power of{' '}
      <Link href='https://react-spectrum.adobe.com/react-aria/'>
        React Aria
      </Link>{' '}
      and styled with <Link href='https://tailwindcss.com'>Tailwind CSS</Link>.
      Accessible by design, thoughtfully styled, and effortlessly yours.
    </p>
    <p className='text-canvas-foreground-muted text-lg leading-8 text-pretty'>
      From everyday controls to complete application layouts, Patina offers over
      100 <span className='whitespace-nowrap'>ready-to-use</span> components and
      a growing collection of original creations. Start simple, make it your
      own, and when you need to go deeper, the full power of React Aria is right
      there with you.
    </p>
    <p className='text-canvas-foreground text-base font-medium'>
      Everything you see here is built with Patina. Even the sidebar.
    </p>
    <div className='flex flex-wrap gap-3'>
      <LinkButton href='/tracker' variant='solid' tone='primary' size='lg'>
        <IconRocket aria-hidden className={icon} />
        Sample app
      </LinkButton>
      <LinkButton href='/components' size='lg'>
        <IconLayoutGrid aria-hidden className={icon} />
        Browse components
      </LinkButton>
      <LinkButton
        href='https://github.com/skonkwerks/patina'
        variant='ghost'
        size='lg'
      >
        <IconBrandGithub aria-hidden className={icon} />
        GitHub
      </LinkButton>
    </div>
    <InstallCommand />
  </section>
);
C.displayName = 'Hero';

export default C;
