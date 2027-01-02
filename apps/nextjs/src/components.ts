import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

const PAGES = path.join(process.cwd(), '../showcase/src/pages/components');

/** Every component with examples, in alphabetical order, read when the site is built. */
export const components = readdirSync(PAGES)
  .filter((name) => existsSync(path.join(PAGES, name, 'examples')))
  .sort();
