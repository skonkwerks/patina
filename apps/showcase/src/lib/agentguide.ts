import {
  declarationOf,
  type PackageApi,
  summaryOf,
  typesOf,
  wordsOf,
} from './apireference.js';
import type { CatalogEntry } from './catalog.js';
import type { ComponentDoc } from './docs/types.js';
import { builtOn, REACT_ARIA, REACT_ARIA_PAGES } from './reactaria.js';

/** The site's address, for links that must hold wherever an agent read the text. */
export const SITE = 'https://reactpatina.com';

export const REPOSITORY = 'https://github.com/skonkwerks/patina';
const RAW = 'https://raw.githubusercontent.com/skonkwerks/patina/main';

/** One group of components, as the gallery lists it. */
type Group = Readonly<{ href: string; title: string; description: string }>;

/** A module of a gallery page's folder: its file name and its source. */
export type SourceFile = Readonly<{ name: string; text: string }>;

type PageExample = Readonly<{
  title: string;
  description: string;
  hint: string | undefined;
  /** What the example draws, moved to the margin. */
  body: string;
}>;

// The pages are formatted by Prettier, so an example opens and closes at the same indent on each.
const EXAMPLE = /^ {4}<Example\b(.*?)>\n(.*?)^ {4}<\/Example>$/gms;

const propOf = (props: string, name: string) => {
  const match = new RegExp(`\\b${name}=(?:'([^']*)'|"([^"]*)")`).exec(props);
  return match?.[1] ?? match?.[2];
};

/**
 * The examples of a gallery page, read from its source. It throws on one it cannot read, so the
 * build stops rather than leave an example out.
 */
export const examplesOf = (page: string): readonly PageExample[] => {
  const examples = [...page.matchAll(EXAMPLE)].map((match) => {
    const [, props = '', body = ''] = match;
    const title = propOf(props, 'title');
    const description = propOf(props, 'description');
    if (title === undefined || description === undefined) {
      throw new Error(`An example has no plain title or description: ${props}`);
    }
    return {
      title,
      description,
      hint: propOf(props, 'hint'),
      body: body.replaceAll(/^ {6}/gm, '').trimEnd(),
    };
  });
  const written = [...page.matchAll(/<Example\b/g)].length;
  if (examples.length !== written) {
    throw new Error(
      `Read ${String(examples.length)} of a page's ${String(written)} examples`,
    );
  }
  return examples;
};

const code = (text: string) => `\`\`\`tsx\n${text.trim()}\n\`\`\``;

const referenceLink = (name: string) =>
  `[${name}](${SITE}/reference/${name}.md)`;

const namesOf = ({ name, parts = [] }: CatalogEntry) => [name, ...parts];

const nameList = (names: readonly string[]) =>
  names.map((name) => `\`${name}\``).join(', ');

/** What a page's module declares between its imports and the page itself, which its examples use. */
const declarationsOf = (page: string) =>
  (
    /^import .*? from '[^']+';\n(?!\n?import )(.*?)^const \w+Page = /ms.exec(
      page.slice(Math.max(0, page.lastIndexOf('\nimport ') + 1)),
    )?.[1] ?? ''
  ).trim();

/**
 * A gallery page in Markdown: its components with their other names, then each example with what to
 * try and its code. An example drawn by a module of its own gives that module; what the examples
 * share stands at the end.
 */
export const pageGuide = (
  group: Group,
  entries: readonly CatalogEntry[],
  page: string,
  files: readonly SourceFile[],
) => {
  const examples = examplesOf(page);
  const fileOf = (body: string) => {
    const component = /^<(\w+) \/>$/.exec(body)?.[1];
    const module =
      component === undefined
        ? undefined
        : new RegExp(`^import ${component} from '\\./(\\w+)\\.js';`, 'm').exec(
            page,
          )?.[1];
    return files.find((file) => file.name === `${module ?? ''}.tsx`);
  };
  const shown = new Set(examples.map(({ body }) => fileOf(body)?.name));
  const shared = files.filter((file) => !shown.has(file.name));
  const declarations = declarationsOf(page);
  return (
    [
      `# ${group.title}`,
      `> ${group.description}. Live at ${SITE}${group.href}`,
      "Every component comes from `@skonkwerks/patina`. Each component's props are in its reference.",
      '## Components',
      entries
        .map(
          (entry) =>
            `- ${nameList(namesOf(entry))}${entry.section === undefined ? '' : `: in "${entry.section}"`}. Also called ${entry.aliases.join(', ')}. Reference: ${referenceLink(entry.name)}.`,
        )
        .join('\n'),
      ...examples.flatMap(({ title, description, hint, body }) => [
        `## ${title}`,
        `${description}.`,
        ...(hint === undefined ? [] : [hint]),
        code(fileOf(body)?.text ?? body),
      ]),
      ...(shared.length === 0 && declarations === ''
        ? []
        : [
            '## What the examples share',
            "Sample data and helpers the code above uses. An import from `../../../lib/` is the site's own, not Patina's.",
            ...(declarations === '' ? [] : [code(declarations)]),
            ...shared.flatMap(({ name, text }) => [`### ${name}`, code(text)]),
          ]),
    ].join('\n\n') + '\n'
  );
};

/**
 * A component's reference: what it and its parts are, and their types with every prop's comment. One
 * built on React Aria's sends the reader there for the behavior, and shows what Patina adds.
 */
export const componentReference = (
  api: PackageApi,
  {
    name,
    parts = [],
    page,
    section: title,
  }: Partial<CatalogEntry> & { name: string },
) => {
  const aria = builtOn(name);
  const describe = (each: string) => {
    const own = declarationOf(api, each);
    return own === undefined
      ? `\`${each}\` is React Aria's own, exported again.`
      : wordsOf(own.comment);
  };
  const types = typesOf(
    api,
    [name, ...parts].map((each) => `${each}Props`),
  );
  const example =
    page === undefined
      ? undefined
      : page === '/tracker'
        ? `Used in [the guide's app shell](${SITE}/guide.md).`
        : `Working code: "${title ?? ''}" in [its page's examples](${SITE}${page}.md).`;
  const used = parts.map((part) => `### ${part}\n\n${describe(part)}`);
  const sections: readonly (string | undefined)[] = [
    `# ${name}`,
    describe(name),
    aria === undefined
      ? undefined
      : `${aria} Its behavior, events and remaining props are described there; the types below are what Patina adds or changes. Import it from \`@skonkwerks/patina\`, and leave the look to Patina.`,
    example,
    ...(used.length === 0 ? [] : ['## Used with it', ...used]),
    '## Types',
    "A type whose name starts with `Aria` is React Aria's, under its name without the prefix.",
    code(types),
  ];
  return (
    sections.filter((section) => section !== undefined).join('\n\n') + '\n'
  );
};

/** The hooks and functions the package exports, but for the looks (`buttonStyles`). */
export const functionsReference = (api: PackageApi) => {
  const functions = [...api.exported]
    .filter((name) => /^[a-z]/.test(name) && !name.endsWith('Styles'))
    .flatMap((name) => declarationOf(api, name) ?? [])
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    [
      '# Hooks and functions',
      'What `@skonkwerks/patina` exports beside its components.',
      ...functions.flatMap(({ name, comment, text }) => [
        `## ${name}`,
        wordsOf(comment),
        code(text),
      ]),
      '## Their types',
      code(
        typesOf(
          api,
          functions.flatMap(({ text }) =>
            [...text.matchAll(/\b[A-Z]\w+\b/g)].map(([type]) => type),
          ),
        ),
      ),
    ].join('\n\n') + '\n'
  );
};

/** Theming: the README's section, then the color tokens' contract from the stylesheet's comment. */
export const themesGuide = (readme: string, stylesheet: string) => {
  const section = /^## Themes\n(.*?)(?=^## )/ms.exec(readme)?.[1];
  const contract = /^ \* THE TOKEN CONTRACT\. (.*?)\*\//ms.exec(
    stylesheet,
  )?.[1];
  if (section === undefined || contract === undefined) {
    throw new Error('The README or the stylesheet no longer describes themes');
  }
  return `# Themes

${section.trim()}

## The color tokens

A class names a token as Tailwind does: \`bg-surface\`, \`text-surface-foreground\`, \`border-surface-border\`. A theme of your own starts as a copy of [the Patina theme](${RAW}/packages/patina/themes/patina.css).

\`\`\`text
${contract.replaceAll(/^ \* ?/gm, '').trim()}
\`\`\`
`;
};

/**
 * The site's `/llms.txt` (https://llmstxt.org): what Patina is, the rules code written with it
 * follows, and where each page's Markdown is. It stays short, since an agent reads it whole; the
 * detail is behind the links.
 */
export const llmsText = (
  groups: readonly Group[],
  catalog: readonly CatalogEntry[],
  notInGallery: readonly string[],
  api: PackageApi,
  docs: readonly ComponentDoc[],
) => {
  const all = [...catalog.map((entry) => entry.name), ...notInGallery];
  const own = all.filter((name) => !(name in REACT_ARIA_PAGES));
  const wrapped = all.filter((name) => name in REACT_ARIA_PAGES);
  const namesOn = (page: string) =>
    nameList(catalog.filter((entry) => entry.page === page).flatMap(namesOf));
  return `# React Patina

> Accessible React components for the web, built on React Aria Components and styled with Tailwind CSS 4, from everyday controls to a whole application layout. It works in single-page apps, such as those built with Vite, and supports server-side rendering (SSR), including the Next.js App Router. The npm package is \`@skonkwerks/patina\`.

Read the guide first to install Patina and set it up. Then, for what you build, read an examples page for working code and a component's reference for its props. Every page of the gallery has its Markdown at its own address with \`.md\` added.

These pages describe the newest source, which can be ahead of the version an app has installed. The installed package's type definitions describe every prop of that version, and they decide.

### Rules for code that uses Patina

- Look for a Patina component before building one, under its other names too: a modal is \`Dialog\`, a badge is \`Chip\`, a toast is \`showToast\` with a \`ToastRegion\`.
- Import every component from \`@skonkwerks/patina\`, its one entry.
- In an app rendered on a server, such as a Next.js app, a server component can render Patina's components. One that is given a function, such as \`onPress\`, belongs in a file marked \`'use client'\`, and so do the items of a collection, such as a \`Table\`'s rows or a \`Menu\`'s items. The SSR guide has the rest.
- Behavior and events are React Aria's: \`onPress\`, not \`onClick\`.
- Buttons take \`variant\` (\`solid\`, \`outline\`, \`ghost\`, \`link\`), \`tone\` (\`neutral\`, \`primary\`, \`destructive\`), \`size\` and \`radius\`. A component that shows a state takes a status \`tone\`: \`neutral\`, \`info\`, \`success\`, \`warning\` or \`error\`.
- Color with the theme's tokens (\`bg-surface\`, \`text-surface-foreground\`), never a fixed color, so light, dark and every theme work.
- Give a control that shows only an icon an \`aria-label\`.
- Say why a button or a toggle cannot be pressed with \`disabledReason\`, and show a pending one with \`isPending\`.
- Give a field its \`label\` and \`description\` as props; the field draws them.

## Guide

- [Guide](${SITE}/guide.md): installing, setting up, themes, looks, other languages, dates, a Content Security Policy, a time range for charts and queries, swimlane charts, timeline charts, a dashboard people arrange and its saved layout, a tray of what a person has picked, pictures compared side by side, and the app shell (${namesOn('/tracker')})
- [Themes](${SITE}/themes.md): choosing a theme, making one, dark mode, and every color token with what it is for
- [Vite and single-page apps](${SITE}/vite.md): setting up an app rendered in the browser, connecting React Router or TanStack Router, and restoring a stored theme
- [Server-side rendering (SSR)](${SITE}/ssr.md): setting up a Next.js app, what belongs in a client component, charts in the HTML, and values the server does not have
- [Hooks and functions](${SITE}/reference/functions.md): \`useCollection\`, \`useSidePanel\`, \`showToast\`, \`timeRangeBounds\` and the rest
- [Contributing](${RAW}/CONTRIBUTING.md): the naming spec for components, props and color tokens

## Examples

Each page has every example's code and the components' other names.

${groups
  .map(
    ({ href, title, description }) =>
      `- [${title}](${SITE}${href}.md): ${description}. ${namesOn(href)}`,
  )
  .join('\n')}

## Component pages

Complete documentation per component: usage guidance, examples with source, interaction and accessibility behavior, the full property reference and localizable messages.

${docs
  .map(
    ({ name, slug, title, summary }) =>
      `- [${title}](${SITE}/components/${slug}.md): \`${name}\`. ${summary}`,
  )
  .join('\n')}

## Patina's own components

These are Patina's designs, so their reference is their whole documentation.

${own
  .map(
    (name) =>
      `- ${referenceLink(name)}: ${summaryOf(declarationOf(api, name)?.comment ?? '')}`,
  )
  .join('\n')}

## Components built on React Aria's

React Aria gives these their behavior, and its documentation describes it in depth: keyboard use, events, controlled values, collections. Each reference links to React Aria's page and lists what Patina adds. Take the behavior from React Aria's page, not its markup or CSS, and import the component from Patina: where the two differ, Patina's types decide.

${wrapped.map((name) => `- ${referenceLink(name)}`).join('\n')}

## React Aria

- [React Aria's index](${REACT_ARIA}/llms.txt): every page of its documentation
- [Collections](${REACT_ARIA}/collections.md): static and dynamic items in lists, menus and tables
- [Selection](${REACT_ARIA}/selection.md): single and multiple selection, controlled or not
- [Forms](${REACT_ARIA}/forms.md): values, validation and submitting
- [Drag and drop](${REACT_ARIA}/dnd.md): moving items within and between collections
- [Testing](${REACT_ARIA}/testing.md): simulating what a person does in a test

## Optional

- [Changelog](${RAW}/packages/patina/CHANGELOG.md): what each version changed
- [Source](${REPOSITORY}): the repository, with every component's stories
`;
};
