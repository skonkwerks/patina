'use client';

import type { ComponentType } from 'react';

import type { Doc } from './docs';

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

/** One example of a component, rendered on the server and hydrated in the browser. */
export const Example = ({ slug, file }: { slug: string; file: string }) => {
  const Content = modules(`./${slug}/examples/${file}.tsx`).default;
  return <Content />;
};
Example.displayName = 'Example';

/** Every example of a component. One that takes the whole window is in a frame, a page of its own. */
export const Examples = ({ slug, title, examples }: Doc) =>
  examples.map(({ title: name, file, frame }) => (
    <section key={file} className='flex min-w-0 flex-col gap-3'>
      <h3 className='text-canvas-foreground-muted text-sm'>{name}</h3>
      {frame === undefined ? (
        <Example slug={slug} file={file} />
      ) : (
        <iframe
          title={`${title}: ${name}`}
          src={`/${slug}/${file}`}
          width={frame.width ?? '100%'}
          height={frame.height}
          className='border-canvas-border max-w-full border'
        />
      )}
    </section>
  ));
Examples.displayName = 'Examples';
