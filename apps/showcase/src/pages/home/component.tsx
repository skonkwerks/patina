import { Link, LinkButton, Page } from '@skonkwerks/patina';

import { Trail } from '../../layout/trail.js';

const INSTALL =
  'npm install @skonkwerks/patina react react-dom react-aria-components @tabler/icons-react motion tailwindcss';

/** The site's front page: what Patina is, and the two ways to see it. */
const HomePage = () => (
  <Page
    layout='welcome'
    breadcrumbs={<Trail crumbs={[]} />}
    title='Patina'
    description='Accessible React components, styled with Tailwind CSS'
  >
    <div className='flex flex-col gap-6 text-sm leading-6'>
      <p>
        Patina is a library of React components built on{' '}
        <Link href='https://react-spectrum.adobe.com/react-aria/'>
          React Aria Components
        </Link>{' '}
        and styled with <Link href='https://tailwindcss.com'>Tailwind CSS</Link>
        . React Aria gives every component its behavior: keyboard use, focus,
        screen reader support, and dates and numbers in the reader's language.
        Patina gives them one compact, consistent look, and your theme decides
        every color.
      </p>
      <p>
        Everything on this site is built from Patina: the sidebar, this page,
        the sample app, and the gallery. Switch the theme at the foot of the
        sidebar to see it in light and dark.
      </p>
      <div className='flex flex-wrap gap-2'>
        <LinkButton href='/tracker' variant='solid' tone='primary'>
          Try the sample app
        </LinkButton>
        <LinkButton href='/components'>Browse the components</LinkButton>
      </div>
      <pre className='bg-surface text-surface-foreground border-surface-border overflow-x-auto rounded-lg border p-4 font-mono text-xs'>
        <code>{INSTALL}</code>
      </pre>
      <p>
        The source, the setup steps and the license (MIT) are on{' '}
        <Link href='https://github.com/skonkwerks/patina'>GitHub</Link>.
      </p>
    </div>
  </Page>
);
HomePage.displayName = 'HomePage';

export default HomePage;
