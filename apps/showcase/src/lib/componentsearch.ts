import MiniSearch from 'minisearch';

import { catalog, type CatalogEntry } from './catalog.js';
import { componentDocs } from './docs/registry.js';
import { galleryGroups, sectionId } from './gallery.js';

/** A name's words, lowercase: `DateRangePicker` is "date", "range" and "picker". */
const wordsOf = (name: string) =>
  name
    .replaceAll(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(' ');

/** A name as the index reads it: whole, and its words, so "range" finds `DateRangePicker` too. */
const nameText = (name: string) => {
  const words = wordsOf(name);
  return words.length === 1 ? name : `${name} ${words.join(' ')}`;
};

/**
 * Other names as the index reads them: their words, but for the component's own, which its name
 * finds already; counted twice, they would rank "avatar stack"'s `AvatarGroup` above `Avatar` for
 * "avatar".
 */
const aliasText = (entry: CatalogEntry) => {
  const own = new Set(wordsOf(entry.name));
  return entry.aliases
    .flatMap((alias) => alias.split(' '))
    .filter((word) => !own.has(word))
    .join(' ');
};

/**
 * Each word of a query with two letters beside each other swapped, every way they can be: "tabel"
 * gives "table". A swap is two edits to the typo rule, which forgives one in a word this short.
 * Words shorter than four letters give none, since a swap would make another word too often.
 */
const swaps = (query: string) =>
  query
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length >= 4)
    .flatMap((word) =>
      [...word.slice(1)]
        .map(
          (next, at) =>
            `${word.slice(0, at)}${next}${word.charAt(at)}${word.slice(at + 2)}`,
        )
        .filter((swapped) => swapped !== word),
    );

/** Text as a name is compared with it: lowercase, letters and digits only. */
const compact = (text: string) =>
  text.toLowerCase().replaceAll(/[^a-z0-9]/g, '');

/** One component as the index reads it: its name, its parts' names and its other names. */
type IndexedEntry = Readonly<{
  id: string;
  name: string;
  parts: string;
  aliases: string;
}>;

/**
 * The index: a name counts most, another name next, a part's name least. A word matches as its
 * start while it is being typed, and with a typo: one wrong letter in five, two in ten.
 */
const index = new MiniSearch<IndexedEntry>({
  fields: ['name', 'parts', 'aliases'],
  searchOptions: {
    boost: { name: 3, aliases: 2, parts: 1.5 },
    prefix: true,
    fuzzy: 0.2,
  },
});

/**
 * The pages about one way to use a component, such as a chart of one type, as entries of their own,
 * found by their titles.
 */
const variants = componentDocs
  .filter((doc) => doc.base !== undefined)
  .map((doc): CatalogEntry => ({
    name: doc.title,
    aliases: [],
    page: doc.group,
    section: doc.name,
  }));
const entries = [...catalog, ...variants];
index.addAll(
  entries.map((entry) => ({
    id: entry.name,
    name: nameText(entry.name),
    parts: (entry.parts ?? []).map(nameText).join(' '),
    aliases: aliasText(entry),
  })),
);

const byName = new Map(entries.map((entry) => [entry.name, entry]));
const alphabetical = [...entries].sort((a, b) => a.name.localeCompare(b.name));

/**
 * The components a search finds, the best match first, and before the rest the one the search names
 * exactly ("date picker" is `DatePicker`), then those whose names start with it ("carou" is
 * `Carousel` before `useCarouselState`); every component, by name, while nothing is typed.
 */
export const searchComponents = (query: string): readonly CatalogEntry[] => {
  if (query.trim() === '') {
    return alphabetical;
  }
  const named = compact(query);
  const swapped = swaps(query);
  const found = index
    .search(
      swapped.length === 0
        ? query
        : {
            combineWith: 'OR',
            queries: [query, { queries: swapped, prefix: false, fuzzy: false }],
          },
    )
    .flatMap((result) => byName.get(String(result.id)) ?? []);
  const closeness = ({ name }: CatalogEntry) => {
    const text = compact(name);
    if (text === named) {
      return 0;
    }
    return text.startsWith(named) ? 1 : 2;
  };
  // The sort keeps the index's order among those as close.
  return [...found].sort((a, b) => closeness(a) - closeness(b));
};

/** The component whose name is `name`, as the search gives it back, if there is one. */
export const catalogEntry = (name: string): CatalogEntry | undefined =>
  byName.get(name);

/**
 * Where the site shows a component, as values side by side: its gallery page and section, or the
 * sample app.
 */
export const whereShown = (entry: CatalogEntry): readonly string[] => {
  const group = galleryGroups.find(
    (candidate) => candidate.href === entry.page,
  );
  return group === undefined || entry.section === undefined
    ? ['Sample app']
    : [group.title, entry.section];
};

/**
 * The link to a component, for the router: its own page where it has one, and otherwise its gallery
 * page and the section's id.
 */
export const sectionLink = (entry: CatalogEntry) => {
  const doc = componentDocs.find((each) =>
    each.base === undefined
      ? each.name === entry.name
      : each.title === entry.name,
  );
  return doc === undefined
    ? {
        to: entry.page,
        hash:
          entry.section === undefined ? undefined : sectionId(entry.section),
      }
    : { to: `/components/${doc.slug}` as const, hash: undefined };
};
