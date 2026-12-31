import { Link } from '@skonkwerks/patina';

import type { ComponentDoc, ComponentSource } from '../../../lib/docs/types.js';
import { sectionId } from '../../../lib/gallery.js';
import { ColoredCode } from './coloredcode.js';
import { InlineText } from './inlinetext.js';
import { PropertyRows } from './propertyrows.js';
import { Reference } from './reference.js';
import { Section, Subsection } from './section.js';

/**
 * A component's API: its properties, then the types they use. A page with a `base` lists its own part
 * and leads to the rest.
 */
export const ApiSection = ({
  doc,
  source,
  base,
}: {
  doc: ComponentDoc;
  source: ComponentSource;
  /** The page of the whole component, on a page about one way to use it. */
  base: ComponentDoc | undefined;
}) => {
  const { api } = source;
  const named = (names: readonly string[]) =>
    names.flatMap((name) =>
      api.properties.filter((each) => each.name === name),
    );
  return (
    <Section title='API'>
      {base !== undefined && (
        <p className='text-canvas-foreground max-w-prose text-sm leading-6'>
          All other properties, interaction, accessibility and localization are
          described in{' '}
          <Link href={`/components/${base.slug}`}>{base.title}</Link>.
        </p>
      )}
      {doc.inherited !== undefined && (
        <p className='text-canvas-foreground max-w-prose text-sm leading-6'>
          <InlineText text={doc.inherited} />
        </p>
      )}
      <Subsection title={doc.name}>
        <Reference
          headings={['Name', 'Type', 'Default']}
          groups={doc.properties.groups.map(({ title, names, isOpen }) => ({
            id: `properties-${sectionId(title)}`,
            title,
            isOpen,
            content: (
              <PropertyRows
                label={title}
                source={source}
                properties={named(names)}
              />
            ),
          }))}
        >
          <PropertyRows
            label={doc.name}
            source={source}
            properties={named(doc.properties.main)}
          />
        </Reference>
      </Subsection>
      {api.types.length > 0 && (
        <Subsection title='Types'>
          <Reference
            groups={api.types.map(
              ({ name, summary, definition, properties }) => ({
                id: sectionId(name),
                title: name,
                isOpen: base !== undefined,
                content: (
                  <>
                    <div className='border-surface-border flex flex-col gap-2 border-b px-4 py-3 text-sm leading-6 last:border-b-0'>
                      <p>
                        <InlineText text={summary} />
                      </p>
                      {definition !== undefined && (
                        <code className='font-mono text-[0.8125rem] break-words'>
                          <ColoredCode
                            code={source.types[definition] ?? []}
                            links={source.links}
                          />
                        </code>
                      )}
                    </div>
                    {properties.length > 0 && (
                      <PropertyRows
                        label={name}
                        source={source}
                        properties={properties}
                      />
                    )}
                  </>
                ),
              }),
            )}
          />
        </Subsection>
      )}
    </Section>
  );
};
ApiSection.displayName = 'ApiSection';
