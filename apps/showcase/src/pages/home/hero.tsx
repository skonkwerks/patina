import {
  IconBrandGithub,
  IconLayoutGrid,
  IconRocket,
} from '@tabler/icons-react';

import { Hero, heroStyles, Link, LinkButton } from '@skonkwerks/patina';

import { HeroArtwork } from '../../components/brand/heroartwork.js';
import { NpmMark } from '../../components/brand/npmmark.js';
import InstallCommand from './installcommand.js';

const icon = 'size-5';

/**
 * The page's opening: Patina's `Hero` with the headline and the pitch over the contour artwork,
 * then the rest of the pitch, the ways in, and the install commands.
 */
const C = () => (
  <div className='flex flex-col gap-6'>
    <Hero
      title='React Aria, refined.'
      description={
        <p>
          Beautifully crafted React components built on the power of{' '}
          <Link href='https://react-spectrum.adobe.com/react-aria/'>
            React Aria
          </Link>{' '}
          and styled with{' '}
          <Link href='https://tailwindcss.com'>Tailwind CSS</Link>. Accessible
          by design, thoughtfully styled, and effortlessly yours.
        </p>
      }
      backdrop={<HeroArtwork />}
    />
    <div className='flex max-w-3xl flex-col gap-6'>
      <p className={heroStyles().description()}>
        From everyday controls to complete application layouts, Patina offers
        over 100 <span className='whitespace-nowrap'>ready-to-use</span>{' '}
        components and a growing collection of original creations. Beautiful out
        of the box, yours to customize, and backed by the full power of React
        Aria's primitives.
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
        <LinkButton href='https://github.com/skonkwerks/patina' size='lg'>
          <IconBrandGithub aria-hidden className={icon} />
          GitHub
        </LinkButton>
        <LinkButton
          href='https://www.npmjs.com/package/@skonkwerks/patina'
          size='lg'
        >
          <NpmMark className='size-4' />
          npm
        </LinkButton>
      </div>
      <InstallCommand />
    </div>
  </div>
);
C.displayName = 'HomeHero';

export default C;
