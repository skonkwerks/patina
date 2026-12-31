import type { ComponentType } from 'react';

import { Page } from '@skonkwerks/patina';

import { Trail } from '../../../layout/trail.js';
import type { ComponentDoc, ComponentSource } from '../../../lib/docs/types.js';
import { galleryGroups, sectionId } from '../../../lib/gallery.js';
import { CodeBlock } from './codeblock.js';
import { Contents } from './contents.js';
import { InlineText } from './inlinetext.js';
import { LiveExample } from './liveexample.js';
import { PageLinks } from './pagelinks.js';
import { MessageRows, PropertyRows } from './propertyrows.js';
import { Reference } from './reference.js';
import { Section, Subsection } from './section.js';
import { TwoColumns } from './twocolumns.js';

/** The examples' components, by the names of their modules. */
export type ExampleComponents = Readonly<Record<string, ComponentType>>;

const PROSE = 'text-canvas-foreground max-w-prose text-sm leading-6';

/**
 * A component's page: what it is and when to use it, its examples, how it behaves, then every
 * property, type and message from the package's source, the most of them in rows that open. Every component's page is this one, filled in
 * from its `ComponentDoc`.
 */
export const ComponentPage = ({
  doc,
  source,
  examples,
}: {
  doc: ComponentDoc;
  source: ComponentSource;
  examples: ExampleComponents;
}) => {
  const { api, types } = source;
  const linked = new Set(api.types.map((type) => type.name));
  const live = doc.examples.flatMap((example, at) => {
    const Example = examples[example.file];
    const code = source.examples[example.file];
    return Example === undefined || code === undefined
      ? []
      : [
          <LiveExample
            key={example.file}
            title={example.title}
            text={example.text}
            code={code}
            isCodeShown={at === 0}
          >
            <Example />
          </LiveExample>,
        ];
  });
  const named = (names: readonly string[]) =>
    names.flatMap((name) =>
      api.properties.filter((each) => each.name === name),
    );
  const group = galleryGroups.find((each) => each.href === doc.group);
  return (
    <Page
      breadcrumbs={
        <Trail
          crumbs={[
            { label: 'Components', href: '/components' },
            { label: group?.title ?? '', href: doc.group },
            { label: doc.title },
          ]}
        />
      }
      title={doc.title}
    >
      <div className='grid gap-10 pb-10 xl:grid-cols-[minmax(0,1fr)_13rem]'>
        <div className='flex min-w-0 flex-col gap-12'>
          <div className='flex flex-col gap-4'>
            <p className='text-canvas-foreground max-w-prose text-base leading-7'>
              {doc.summary}
            </p>
            <CodeBlock code={source.importCode} label='Import' />
            <PageLinks doc={doc} />
          </div>
          {live[0]}
          <Section title='Usage'>
            <p className={PROSE}>
              <InlineText text={`Use \`${doc.name}\` when:`} />
            </p>
            <ul className={`${PROSE} flex list-disc flex-col gap-1 ps-5`}>
              {doc.uses.map((use) => (
                <li key={use}>
                  <InlineText text={use} />
                </li>
              ))}
            </ul>
            <TwoColumns
              headings={['Use case', 'Recommended component']}
              rows={doc.alternatives.map(({ need, use }) => [need, use])}
            />
          </Section>
          <Section title='Examples'>
            <div className='flex flex-col gap-10'>{live.slice(1)}</div>
          </Section>
          <Section title='Interaction'>
            {doc.interactions.map(({ title, rows }) => (
              <Subsection key={title} title={title}>
                <TwoColumns
                  headings={['Input', 'Behavior']}
                  rows={rows.map(({ input, result }) => [input, result])}
                />
              </Subsection>
            ))}
          </Section>
          <Section title='Accessibility'>
            <ul className={`${PROSE} flex list-disc flex-col gap-1 ps-5`}>
              {doc.accessibility.map((each) => (
                <li key={each}>
                  <InlineText text={each} />
                </li>
              ))}
            </ul>
          </Section>
          <Section title='API'>
            <Subsection title={doc.name}>
              <Reference
                headings={['Name', 'Type', 'Default']}
                groups={doc.properties.groups.map(
                  ({ title, names, isOpen }) => ({
                    id: `properties-${sectionId(title)}`,
                    title,
                    isOpen,
                    content: (
                      <PropertyRows
                        label={title}
                        linked={linked}
                        types={types}
                        properties={named(names)}
                      />
                    ),
                  }),
                )}
              >
                <PropertyRows
                  label={doc.name}
                  linked={linked}
                  types={types}
                  properties={named(doc.properties.main)}
                />
              </Reference>
            </Subsection>
            {api.types.length > 0 && (
              <Subsection title='Types'>
                <Reference
                  groups={api.types.map(({ name, summary, properties }) => ({
                    id: sectionId(name),
                    title: name,
                    content: (
                      <>
                        <p className='border-surface-border border-b px-4 py-3 text-sm leading-6'>
                          <InlineText text={summary} />
                        </p>
                        <PropertyRows
                          label={name}
                          linked={linked}
                          types={types}
                          properties={properties}
                        />
                      </>
                    ),
                  }))}
                />
              </Subsection>
            )}
          </Section>
          {doc.words !== undefined && (
            <Section title='Localization'>
              <p className={PROSE}>
                <InlineText
                  text={`Built-in strings, including those announced by assistive technology. Override them in the \`${doc.words.group}\` group of the \`I18nProvider\` \`messages\` prop.`}
                />
              </p>
              {source.wordsCode !== undefined && (
                <CodeBlock
                  code={source.wordsCode}
                  label='Overriding a message'
                />
              )}
              <Reference
                groups={[
                  {
                    id: 'messages',
                    title: `Messages (${String(api.words.length)})`,
                    content: <MessageRows words={api.words} />,
                  },
                ]}
              />
            </Section>
          )}
        </div>
        <aside className='sticky top-6 hidden max-h-[calc(100dvh-3rem)] self-start overflow-y-auto xl:block'>
          <Contents
            entries={[
              ...doc.examples.slice(0, 1).map(({ title }) => ({ title })),
              { title: 'Usage' },
              { title: 'Examples', parts: doc.examples.slice(1) },
              { title: 'Interaction' },
              { title: 'Accessibility' },
              {
                title: 'API',
                parts: [{ title: doc.name }, { title: 'Types' }].slice(
                  0,
                  api.types.length > 0 ? 2 : 1,
                ),
              },
              ...(doc.words === undefined ? [] : [{ title: 'Localization' }]),
            ]}
          />
        </aside>
      </div>
    </Page>
  );
};
ComponentPage.displayName = 'ComponentPage';
