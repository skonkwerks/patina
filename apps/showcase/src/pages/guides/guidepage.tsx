import { Page } from '@skonkwerks/patina';

import { Trail } from '../../layout/trail.js';
import type { Code } from '../../lib/docs/code.js';
import type { Guide, GuidePart } from '../../lib/guides/types.js';
import { CodeBlock } from '../components/docs/codeblock.js';
import { Contents } from '../components/docs/contents.js';
import { InlineText } from '../components/docs/inlinetext.js';
import { MarkdownLinks } from '../components/docs/pagelinks.js';
import { Section, Subsection } from '../components/docs/section.js';
import { TwoColumns } from '../components/docs/twocolumns.js';

type ColoredCode = Readonly<Record<string, Code>>;

/** What a part of a guide says, under its title. */
const PartContent = ({
  part,
  code,
}: {
  part: GuidePart;
  code: ColoredCode;
}) => (
  <>
    {part.texts?.map((text) => (
      <p
        key={text}
        className='text-canvas-foreground max-w-prose text-sm leading-6'
      >
        <InlineText text={text} />
      </p>
    ))}
    {part.table !== undefined && <TwoColumns {...part.table} />}
    {part.code?.map(({ title }) => (
      <figure key={title} className='flex flex-col gap-2'>
        <figcaption className='text-canvas-foreground-muted font-mono text-xs'>
          {title}
        </figcaption>
        <CodeBlock code={code[title] ?? []} label={title} />
      </figure>
    ))}
  </>
);
PartContent.displayName = 'PartContent';

/** A guide's page: its sections in order, with their code, and the contents beside them. */
export const GuidePage = ({
  guide,
  code,
}: {
  guide: Guide;
  code: ColoredCode;
}) => (
  <Page
    breadcrumbs={<Trail crumbs={[{ label: guide.title }]} />}
    title={guide.title}
  >
    <div className='grid gap-10 pb-10 xl:grid-cols-[minmax(0,1fr)_13rem]'>
      <div className='flex min-w-0 flex-col gap-12'>
        <div className='flex flex-col gap-4'>
          <p className='text-canvas-foreground max-w-prose text-base leading-7'>
            <InlineText text={guide.summary} />
          </p>
          <MarkdownLinks address={`/${guide.slug}.md`} />
        </div>
        {guide.sections.map((section) => (
          <Section key={section.title} title={section.title}>
            <PartContent part={section} code={code} />
            {section.parts?.map((part) => (
              <Subsection key={part.title} title={part.title}>
                <PartContent part={part} code={code} />
              </Subsection>
            ))}
          </Section>
        ))}
      </div>
      <aside className='sticky top-6 hidden max-h-[calc(100dvh-3rem)] self-start overflow-y-auto xl:block'>
        <Contents entries={guide.sections} />
      </aside>
    </div>
  </Page>
);
GuidePage.displayName = 'GuidePage';
