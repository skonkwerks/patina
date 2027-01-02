type Example = Readonly<{
  title: string;
  file: string;
  /** For an example that takes the whole window: the size of a window of its own. */
  frame?: Readonly<{ height: number; width?: number }>;
}>;

export type Doc = Readonly<{
  slug: string;
  title: string;
  /** The address of its group on the showcase, such as `/components/actions`. */
  group: string;
  examples: readonly Example[];
}>;

type Group = Readonly<{ href: string; title: string }>;

/**
 * What the showcase says of its groups and of each component: plain data, read by its path as the
 * examples are. The files left out import others by their built names, which the bundler
 * does not find.
 */
const modules = require.context<Readonly<Record<string, unknown>>>(
  '../../showcase/src/lib',
  true,
  /^\.\/(gallery|docs\/(?!registry|pageapi|markdown)[a-z]+)\.ts$/,
);

const isDoc = (value: unknown): value is Doc =>
  typeof value === 'object' &&
  value !== null &&
  'slug' in value &&
  'group' in value &&
  'examples' in value;

/** Every component the showcase documents, in alphabetical order. */
export const docs: readonly Doc[] = modules
  .keys()
  .flatMap((path) => Object.values(modules(path)).filter(isDoc))
  .sort((a, b) => a.title.localeCompare(b.title, 'en'));

const isGroups = (value: unknown): value is readonly Group[] =>
  Array.isArray(value) && value.length > 0;

const readGroups = () => {
  const { galleryGroups } = modules('./gallery.ts');
  if (!isGroups(galleryGroups)) {
    throw new Error('The showcase has no groups');
  }
  return galleryGroups.map(({ href, title }) => ({
    href,
    title,
    /** Its name in this app's addresses. */
    slug: href.replace('/components/', ''),
  }));
};

/** The showcase's groups, in its order. */
export const groups = readGroups();
