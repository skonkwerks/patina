import type { CatalogEntry } from './catalog.js';

/** The site's address, for links that must hold wherever an agent read the text. */
export const SITE = 'https://reactpatina.com';

const REPOSITORY = 'https://github.com/skonkwerks/patina';
const RAW = 'https://raw.githubusercontent.com/skonkwerks/patina/main';

const REACT_ARIA = 'https://react-aria.adobe.com';

/**
 * The page of React Aria's documentation for the component each of Patina's is built on, where it
 * has one: its behavior is described there, and React Aria publishes each page in Markdown.
 */
export const REACT_ARIA_PAGES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(
    [
      'Breadcrumbs',
      'Button',
      'Calendar',
      'Checkbox',
      'ColorArea',
      'ColorField',
      'ColorPicker',
      'ColorSlider',
      'ColorSwatch',
      'ColorSwatchPicker',
      'ColorWheel',
      'ComboBox',
      'DateField',
      'DatePicker',
      'DateRangePicker',
      'Disclosure',
      'DropZone',
      'FileTrigger',
      'Form',
      'GridList',
      'Link',
      'ListBox',
      'Menu',
      'Meter',
      'NavigationTree',
      'NumberField',
      'Popover',
      'ProgressBar',
      'RadioGroup',
      'RangeCalendar',
      'SearchField',
      'Select',
      'Separator',
      'Slider',
      'Switch',
      'Table',
      'Tabs',
      'TagGroup',
      'TextField',
      'TimeField',
      'TokenField',
      'Toolbar',
      'Tooltip',
      'Tree',
    ].map((name) => [name, name]),
  ),
  ActionMenu: 'Menu',
  AlertDialog: 'Modal',
  CommandPalette: 'Autocomplete',
  Dialog: 'Modal',
  DropTarget: 'DropZone',
  GridListRow: 'GridList',
  GridListTile: 'GridList',
  IconButton: 'Button',
  LinkButton: 'Link',
  TextArea: 'TextField',
  ToastRegion: 'Toast',
  Toggle: 'ToggleButton',
  ToggleGroup: 'ToggleButtonGroup',
};

const reactAriaLink = (page: string) => `[${page}](${REACT_ARIA}/${page}.md)`;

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

const namesOf = ({ name, parts = [] }: CatalogEntry) => [name, ...parts];

const builtOn = (name: string) => {
  const page = REACT_ARIA_PAGES[name];
  return page === undefined
    ? ''
    : ` Built on React Aria's ${reactAriaLink(page)}.`;
};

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
      "Every component comes from `@skonkwerks/patina`. Its props are described in the package's type definitions.",
      '## Components',
      entries
        .map(
          (entry) =>
            `- ${nameList(namesOf(entry))}: in "${entry.section ?? ''}". Also called ${entry.aliases.join(', ')}.${builtOn(entry.name)}`,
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
 * The site's `/llms.txt` (https://llmstxt.org): what Patina is, the rules code written with it
 * follows, and where each page's Markdown is. It stays short, since an agent reads it whole; the
 * detail is behind the links.
 */
export const llmsText = (
  groups: readonly Group[],
  catalog: readonly CatalogEntry[],
) => {
  const namesOn = (page: string) =>
    nameList(catalog.filter((entry) => entry.page === page).flatMap(namesOf));
  return `# Patina

> Accessible React components built on React Aria Components and styled with Tailwind CSS 4, from everyday controls to a whole application layout. The npm package is \`@skonkwerks/patina\`.

Read the guide first to install Patina and set it up, then the page for each kind of component you need: it has the components' other names, how to use them, and working code. Every page of the gallery has its Markdown at its own address with \`.md\` added.

These pages describe the newest source, which can be ahead of the version an app has installed. The installed package's type definitions describe every prop of that version, and they decide.

### Rules for code that uses Patina

- Look for a Patina component before building one, under its other names too: a modal is \`Dialog\`, a badge is \`Chip\`, a toast is \`showToast\` with a \`ToastRegion\`.
- Import every component from \`@skonkwerks/patina\`, its one entry.
- Behavior and events are React Aria's: \`onPress\`, not \`onClick\`.
- Buttons take \`variant\` (\`solid\`, \`outline\`, \`ghost\`, \`link\`), \`tone\` (\`neutral\`, \`primary\`, \`destructive\`), \`size\` and \`radius\`. A component that shows a state takes a status \`tone\`: \`neutral\`, \`info\`, \`success\`, \`warning\` or \`error\`.
- Color with the theme's tokens (\`bg-surface\`, \`text-surface-foreground\`), never a fixed color, so light, dark and every theme work.
- Give a control that shows only an icon an \`aria-label\`.
- Say why a button cannot be pressed with \`disabledReason\`, and show a pending one with \`isPending\`.
- Give a field its \`label\` and \`description\` as props; the field draws them.

## Guide

- [Guide](${SITE}/guide.md): installing, setting up, themes, looks, other languages, dates, a Content Security Policy, and the app shell (${namesOn('/tracker')})
- [Contributing](${RAW}/CONTRIBUTING.md): the naming spec for components, props and color tokens

## Components

${groups
  .map(
    ({ href, title, description }) =>
      `- [${title}](${SITE}${href}.md): ${description}. ${namesOn(href)}`,
  )
  .join('\n')}

## React Aria

Patina's interactive components are React Aria's with a look and some props of their own, so React Aria's documentation describes their behavior in depth: keyboard use, events, controlled values, collections. Each component's page above links to the one it is built on. Take the behavior from there, not the markup or the CSS, and import the component from Patina: where the two differ, Patina's types decide.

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
