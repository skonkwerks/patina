import {
  IconAccessible,
  IconChecklist,
  IconLanguage,
  IconLayoutDashboard,
  IconPackage,
  IconPalette,
  IconServer,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';

import { Header } from '@skonkwerks/patina';

const icon = 'size-6';

const highlights: readonly {
  id: string;
  icon: ReactNode;
  title: string;
  text: string;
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
    id: 'server',
    icon: <IconServer aria-hidden className={icon} />,
    title: 'Server rendering',
    text: 'Works with SSR in the Next.js App Router and other React frameworks. Its components are tested in a Next.js app for hydration errors.',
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
          </div>
        </li>
      ))}
    </ul>
  </section>
);
C.displayName = 'Highlights';

export default C;
