'use client';

import type { ComponentType } from 'react';

type ExampleModule = Readonly<{ default: ComponentType }>;

/**
 * The showcase's examples, which an app would write in its own client components. They are read by
 * their path, so a new one appears here by itself.
 */
const modules = require.context<ExampleModule>(
  '../../showcase/src/pages/components',
  true,
  /^\.\/[a-z]+\/examples\/[a-z]+\.tsx$/,
);

/** Every example of a component, each rendered on the server and hydrated in the browser. */
export const Examples = ({ component }: { component: string }) =>
  modules
    .keys()
    .filter((path) => path.startsWith(`./${component}/`))
    .map((path) => {
      const Example = modules(path).default;
      return (
        <section key={path} className='flex flex-col gap-3'>
          <h2 className='font-semibold'>{path.replace(/^.*\/|\.tsx$/g, '')}</h2>
          <Example />
        </section>
      );
    });
Examples.displayName = 'Examples';
