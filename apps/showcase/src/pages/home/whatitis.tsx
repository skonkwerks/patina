import { Header, Link } from '@skonkwerks/patina';

/** What React Patina is, in plain statements that also tell it from projects with similar names. */
const C = () => (
  <section className='flex max-w-3xl flex-col gap-4'>
    <Header variant='section' title='What is React Patina?' />
    <div className='text-canvas-foreground-muted flex flex-col gap-3 text-sm leading-6'>
      <p>
        React Patina, or Patina for short, is an open-source component library
        for React web applications. It is built on React Aria Components, styled
        with Tailwind CSS, written in TypeScript and released under the MIT
        license. The npm package is{' '}
        <Link href='https://www.npmjs.com/package/@skonkwerks/patina'>
          @skonkwerks/patina
        </Link>
        .
      </p>
      <p>
        It works in client-rendered apps, such as single-page apps built with
        Vite, and supports server-side rendering (SSR), including React Server
        Components in the Next.js App Router. The{' '}
        <Link href='/vite'>Vite guide</Link> and the{' '}
        <Link href='/ssr'>SSR guide</Link> have the setup for each. This site is
        built with Vite, and the components are on a{' '}
        <Link href='https://reactpatina.vercel.app/'>Next.js test site</Link>{' '}
        too.
      </p>
      <p>
        It is for the web, not for React Native, and is not related to Patine UI
        or react-native-patina.
      </p>
    </div>
  </section>
);
C.displayName = 'WhatItIs';

export default C;
