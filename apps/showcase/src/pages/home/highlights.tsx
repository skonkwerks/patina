import {
  IconAccessible,
  IconBolt,
  IconChecklist,
  IconLanguage,
  IconLayoutDashboard,
  IconPackage,
  IconPalette,
  IconServer,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';

import { Header, Link } from '@skonkwerks/patina';

import type { GuideSlug } from '../../lib/guides/types.js';

const icon = 'size-6';

const highlights: readonly {
  id: string;
  icon: ReactNode;
  title: string;
  text: string;
  /** Where to see it. */
  link?: Readonly<{ href: `/${GuideSlug}`; label: string }>;
}[] = [
  {
    id: 'accessible',
    icon: <IconAccessible aria-hidden className={icon} />,
    title: 'Accessible by construction',
    text: 'Every interactive component is a React Aria component or built from them, and every story is checked with axe in a browser.',
  },
  {
    id: 'colors',
    icon: <IconPalette aria-hidden className={icon} />,
    title: 'Your colors',
    text: 'The components draw only the color tokens your theme defines, once per mode, so light, dark or a brand of your own is your choice.',
  },
  {
    id: 'vocabulary',
    icon: <IconChecklist aria-hidden className={icon} />,
    title: 'The details handled',
    text: 'A button that cannot be pressed says why, a pending one keeps its label, and every field draws the same label, help and error.',
  },
  {
    id: 'patterns',
    icon: <IconLayoutDashboard aria-hidden className={icon} />,
    title: 'Whole patterns',
    text: 'An app shell with a sidebar and a side panel, tables with search, pages and preferences, a command palette and a media viewer.',
  },
  {
    id: 'spa',
    icon: <IconBolt aria-hidden className={icon} />,
    title: 'Single-page apps',
    text: 'Works in any React app that is rendered in the browser, with no server. This site is built with Vite and TanStack Router.',
    link: {
      href: '/vite',
      label: 'Set up Vite',
    },
  },
  {
    id: 'server',
    icon: <IconServer aria-hidden className={icon} />,
    title: 'Server-side rendering (SSR)',
    text: 'Works in the Next.js App Router and other React frameworks. Its components are tested in a Next.js app for hydration errors.',
    link: {
      href: '/ssr',
      label: 'Set up Next.js',
    },
  },
  {
    id: 'install',
    icon: <IconPackage aria-hidden className={icon} />,
    title: 'Light to install',
    text: 'One entry your bundler tree-shakes, and beyond the peer dependencies your app provides, only a few small libraries.',
  },
  {
    id: 'languages',
    icon: <IconLanguage aria-hidden className={icon} />,
    title: 'Any language',
    text: 'English words by default, replaced in any language with one provider, with its dates, numbers and reading direction.',
  },
];

/** What Patina gives, in short points. */
const C = () => (
  <section className='flex flex-col gap-4'>
    <Header
      variant='section'
      title='What it gives you'
      description='Why an app would build on Patina'
    />
    <ul className='grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-3'>
      {highlights.map((highlight) => (
        <li key={highlight.id} className='flex gap-4'>
          <span className='bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-lg'>
            {highlight.icon}
          </span>
          <div className='flex flex-col gap-1'>
            <h3 className='text-canvas-foreground text-base font-semibold'>
              {highlight.title}
            </h3>
            <p className='text-canvas-foreground-muted text-sm leading-6'>
              {highlight.text}
            </p>
            {highlight.link !== undefined && (
              <p className='text-sm leading-6'>
                <Link href={highlight.link.href}>{highlight.link.label}</Link>
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  </section>
);
C.displayName = 'Highlights';

export default C;
