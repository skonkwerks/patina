import type { ComponentType } from 'react';

import { Link, Page } from '@skonkwerks/patina';

import { Trail } from '../../../layout/trail.js';
import { usageLead } from '../../../lib/docs/markdown.js';
import { isHook } from '../../../lib/docs/pageapi.js';
import { componentDocs, variantsOf } from '../../../lib/docs/registry.js';
import type {
  ComponentDoc,
  ComponentSource,
  PageApi,
} from '../../../lib/docs/types.js';
import { galleryGroups } from '../../../lib/gallery.js';
import { ApiSection } from './apisection.js';
import { CodeBlock } from './codeblock.js';
import { Contents, type ContentsEntry } from './contents.js';
import { ExampleFrame } from './exampleframe.js';
import { InlineText } from './inlinetext.js';
import { LiveExample } from './liveexample.js';
import { PageLinks } from './pagelinks.js';
import { MessageRows } from './propertyrows.js';
import { Reference } from './reference.js';
import { Section, Subsection } from './section.js';
import { TwoColumns } from './twocolumns.js';

/** The examples' components, by the names of their modules. */
export type ExampleComponents = Readonly<Record<string, ComponentType>>;

const PROSE = 'text-canvas-foreground max-w-prose text-sm leading-6';

/** The page's parts, for its contents. */
const contentsOf = (
  doc: ComponentDoc,
  api: PageApi,
  hasVariants: boolean,
): readonly ContentsEntry[] =>
  [
    { title: doc.examples[0]?.title ?? '', isShown: doc.examples.length > 0 },
    { title: 'Chart types', isShown: hasVariants },
    { title: 'Usage', isShown: true },
    { title: 'Examples', parts: doc.examples.slice(1), isShown: true },
    { title: 'Interaction', isShown: doc.interactions.length > 0 },
    { title: 'Accessibility', isShown: doc.accessibility.length > 0 },
    {
      title: 'API',
      parts: [
        { title: doc.name, isShown: !isHook(doc) },
        ...(doc.parts ?? []).map(({ name }) => ({
          title: name,
          isShown: true,
        })),
        { title: 'Functions', isShown: api.functions.length > 0 },
        { title: 'Types', isShown: api.types.length > 0 },
      ].filter((part) => part.isShown),
      isShown: true,
    },
    { title: 'Localization', isShown: doc.words !== undefined },
  ].filter(({ isShown }) => isShown);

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
  const { api } = source;
  const variants = variantsOf(doc);
  const base = componentDocs.find((each) => each.slug === doc.base);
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
            {example.frame === undefined ? (
              <Example />
            ) : (
              <ExampleFrame
                slug={doc.slug}
                file={example.file}
                title={example.title}
                height={example.frame.height}
                width={example.frame.width}
              />
            )}
          </LiveExample>,
        ];
  });
  const group = galleryGroups.find((each) => each.href === doc.group);
  return (
    <Page
      breadcrumbs={
        <Trail
          crumbs={[
            { label: 'Components', href: '/components' },
            { label: group?.title ?? '', href: doc.group },
            ...(base === undefined
              ? []
              : [
                  {
                    label: base.title,
                    href: `/components/${base.slug}` as const,
                  },
                ]),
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
              <InlineText text={doc.summary} />
            </p>
            <CodeBlock code={source.importCode} label='Import' />
            <PageLinks doc={doc} />
          </div>
          {live[0]}
          {variants.length > 0 && (
            <Section title='Chart types'>
              <ul className='bg-surface text-surface-foreground border-surface-border divide-surface-border divide-y rounded-lg border text-sm'>
                {variants.map(({ slug, title, summary }) => (
                  <li key={slug} className='flex flex-col gap-1 px-4 py-3'>
                    <Link href={`/components/${slug}`} className='self-start'>
                      {title}
                    </Link>
                    <p className='text-surface-foreground-muted leading-6'>
                      <InlineText text={summary} />
                    </p>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          <Section title='Usage'>
            <p className={PROSE}>
              <InlineText text={usageLead(doc)} />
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
          {doc.interactions.length > 0 && (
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
          )}
          {doc.accessibility.length > 0 && (
            <Section title='Accessibility'>
              <ul className={`${PROSE} flex list-disc flex-col gap-1 ps-5`}>
                {doc.accessibility.map((each) => (
                  <li key={each}>
                    <InlineText text={each} />
                  </li>
                ))}
              </ul>
            </Section>
          )}
          <ApiSection doc={doc} source={source} base={base} />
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
          <Contents entries={contentsOf(doc, api, variants.length > 0)} />
        </aside>
      </div>
    </Page>
  );
};
ComponentPage.displayName = 'ComponentPage';
