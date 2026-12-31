import type { ComponentApi, Property } from '../properties.js';
import { builtOn } from '../reactaria.js';
import type { ComponentDoc } from './types.js';

/** An example's code as its page shows it: without the line that names it for React's tools. */
export const shownCode = (source: string) =>
  source.replace(/^\w+\.displayName = .*\n/m, '').trim();

/** The line that imports a component. */
export const importLine = (doc: ComponentDoc) =>
  `import { ${doc.name} } from '@skonkwerks/patina';`;

const fence = (text: string) => `\`\`\`tsx\n${text}\n\`\`\``;
const list = (items: readonly string[]) =>
  items.map((item) => `- ${item}`).join('\n');

const propertyLine = (property: Property) =>
  `- \`${property.name}\`${property.isRequired ? ' (required)' : ''}: \`${property.type}\`${property.defaultText === undefined ? '' : `, default ${property.defaultText}`}. ${property.description}`;

/** A component's page in Markdown, for coding agents: all that the page says, in its order. */
export const componentMarkdown = (
  doc: ComponentDoc,
  api: ComponentApi,
  site: string,
  codeOf: (file: string) => string,
) => {
  const aria = builtOn(doc.name);
  const listed = (names: readonly string[]) =>
    names
      .flatMap((name) => api.properties.filter((each) => each.name === name))
      .map(propertyLine)
      .join('\n');
  const sections: readonly (string | readonly string[] | undefined)[] = [
    `# ${doc.title}`,
    `\`${doc.name}\`. ${doc.summary} Live at ${site}/components/${doc.slug}`,
    aria,
    fence(importLine(doc)),
    '## Usage',
    `Use \`${doc.name}\` when:`,
    list(doc.uses),
    'Alternatives:',
    list(doc.alternatives.map(({ need, use }) => `${need}: ${use}`)),
    '## Examples',
    doc.examples.flatMap(({ title, text, file }) => [
      `### ${title}`,
      text,
      fence(shownCode(codeOf(file))),
    ]),
    '## Interaction',
    doc.interactions.flatMap(({ title, rows }) => [
      `### ${title}`,
      list(rows.map(({ input, result }) => `${input}: ${result}`)),
    ]),
    '## Accessibility',
    list(doc.accessibility),
    '## API',
    `### ${doc.name}`,
    listed(doc.properties.main),
    doc.properties.groups.flatMap(({ title, names }) => [
      `#### ${title}`,
      listed(names),
    ]),
    api.types.length === 0 ? undefined : '### Types',
    api.types.flatMap(({ name, summary, properties }) => [
      `#### ${name}`,
      summary,
      properties.map(propertyLine).join('\n'),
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
