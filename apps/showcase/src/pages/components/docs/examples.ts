import type { ComponentType } from 'react';

import type { ExampleComponents } from './componentpage.js';

/** A page's examples by their modules' names, from what its `examples/` folder has. */
export const examplesFrom = (
  modules: Readonly<Record<string, ComponentType>>,
): ExampleComponents =>
  Object.fromEntries(
    Object.entries(modules).map(([path, Example]) => [
      path.replace(/^.*\/(\w+)\.tsx$/, '$1'),
      Example,
    ]),
  );
