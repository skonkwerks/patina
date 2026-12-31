import type { Property } from '../properties.js';
import { builtOn } from '../reactaria.js';
import { isHook } from './pageapi.js';
import type { ComponentDoc, PageApi, PropertyLayout } from './types.js';

/** An example's code as its page shows it: without the line that names it for React's tools. */
export const shownCode = (source: string) =>
  source.replaceAll(/^\w+\.displayName = .*\n/gm, '').trim();

/** The line that imports a component, and the parts used with it. */
export const importLine = (doc: ComponentDoc) =>
  `import { ${[doc.name, ...(doc.parts ?? []).map(({ name }) => name)].join(', ')} } from '@skonkwerks/patina';`;

/** What leads into when to use it: the component by its name, or one way to use it by its title. */
export const usageLead = (doc: ComponentDoc) => {
  const title = doc.title.toLowerCase();
  return doc.base === undefined
    ? `Use \`${doc.name}\` when:`
    : `Use ${/^[aeiou]/.test(title) ? 'an' : 'a'} ${title} when:`;
};

const fence = (text: string) => `\`\`\`tsx\n${text}\n\`\`\``;
const list = (items: readonly string[]) =>
  items.map((item) => `- ${item}`).join('\n');

const propertyLine = (property: Property) =>
  `- \`${property.name}\`${property.isRequired ? ' (required)' : ''}: \`${property.type}\`${property.defaultText === undefined ? '' : `, default ${property.defaultText}`}. ${property.description}`;

/** A component's page in Markdown, for coding agents: all that the page says, in its order. */
export const componentMarkdown = (
  doc: ComponentDoc,
  api: PageApi,
  site: string,
  codeOf: (file: string) => string,
  /** The pages about one way each to use it. */
  variants: readonly ComponentDoc[] = [],
) => {
  const aria = builtOn(doc.name);
  const listed = (layout: PropertyLayout, from: readonly Property[]) => {
    const linesOf = (names: readonly string[]) =>
      names
        .flatMap((name) => from.filter((each) => each.name === name))
        .map(propertyLine)
        .join('\n');
    return [
      ...(layout.main.length === 0 ? [] : [linesOf(layout.main)]),
      ...layout.groups.flatMap(({ title, names }) => [
        `#### ${title}`,
        linesOf(names),
      ]),
    ];
  };
  const sections: readonly (string | readonly string[] | undefined)[] = [
    `# ${doc.title}`,
    `\`${doc.name}\`. ${doc.summary} Live at ${site}/components/${doc.slug}`,
    aria,
    fence(importLine(doc)),
    variants.length === 0
      ? undefined
      : [
          '## Chart types',
          list(
            variants.map(
              ({ slug, title, summary }) =>
                `[${title}](${site}/components/${slug}.md): ${summary}`,
            ),
          ),
        ],
    '## Usage',
    usageLead(doc),
    list(doc.uses),
    'Alternatives:',
    list(doc.alternatives.map(({ need, use }) => `${need}: ${use}`)),
    '## Examples',
    doc.examples.flatMap(({ title, text, file }) => [
      `### ${title}`,
      text,
      fence(shownCode(codeOf(file))),
    ]),
    doc.interactions.length === 0 ? undefined : '## Interaction',
    doc.interactions.flatMap(({ title, rows }) => [
      `### ${title}`,
      list(rows.map(({ input, result }) => `${input}: ${result}`)),
    ]),
    doc.accessibility.length === 0
      ? undefined
      : ['## Accessibility', list(doc.accessibility)],
    '## API',
    doc.base === undefined
      ? undefined
      : `All other properties, interaction, accessibility and localization: ${site}/components/${doc.base}.md`,
    doc.inherited,
    isHook(doc) ? undefined : `### ${doc.name}`,
    listed(doc.properties, api.properties),
    (doc.parts ?? []).flatMap(({ name, summary, properties }) => [
      `### ${name}`,
      summary,
      ...listed(
        properties,
        api.parts.find((part) => part.name === name)?.properties ?? [],
      ),
    ]),
    api.functions.length === 0 ? undefined : '### Functions',
    api.functions.flatMap(({ name, summary, signature }) => [
      `#### ${name}`,
      summary,
      fence(signature),
    ]),
    api.types.length === 0 ? undefined : '### Types',
    api.types.flatMap(({ name, summary, definition, properties }) => [
      `#### ${name}`,
      summary,
      ...(definition === undefined ? [] : [`\`${definition}\``]),
      ...(properties.length === 0
        ? []
        : [properties.map(propertyLine).join('\n')]),
    ]),
    doc.words === undefined
      ? undefined
      : [
          '## Localization',
          `Built-in strings, including those announced by assistive technology. Override them in the \`${doc.words.group}\` group of the \`I18nProvider\` \`messages\` prop.`,
          fence(doc.words.example),
          api.words
            .map(
              ({ name, english, description }) =>
                `- \`${name}\`${english === undefined ? '' : `, "${english}"`}: ${description}`,
            )
            .join('\n'),
        ],
  ];
  return sections.flatMap((section) => section ?? []).join('\n\n') + '\n';
};
