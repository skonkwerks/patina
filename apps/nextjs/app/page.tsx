import Link from 'next/link';

import { components } from '../src/components';

const Index = () => (
  <main className='flex flex-col gap-4 p-6'>
    <h1 className='text-xl font-semibold'>Patina in Next.js</h1>
    <p>
      Every component&apos;s examples, rendered on the server. A hydration error
      appears in the browser&apos;s console.
    </p>
    <ul className='columns-2 md:columns-4'>
      {['servercomponent', ...components].map((name) => (
        <li key={name}>
          <Link
            href={`/${name}`}
            prefetch={false}
            data-page
            className='underline'
          >
            {name}
          </Link>
        </li>
      ))}
    </ul>
  </main>
);
Index.displayName = 'Index';

export default Index;
