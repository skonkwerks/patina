import { Link } from '@skonkwerks/patina';

import { isHook } from '../../../lib/docs/pageapi.js';
import type {
  ComponentDoc,
  ComponentSource,
  PropertyLayout,
} from '../../../lib/docs/types.js';
import { sectionId } from '../../../lib/gallery.js';
import type { Property } from '../../../lib/properties.js';
import { CodeBlock } from './codeblock.js';
import { ColoredCode } from './coloredcode.js';
import { InlineText } from './inlinetext.js';
import { PropertyRows } from './propertyrows.js';
import { Reference } from './reference.js';
import { Section, Subsection } from './section.js';

/** A component's properties: the main ones, then the rest in groups that open. */
const PropertyReference = ({
  name,
  layout,
  properties,
  source,
  idPrefix,
}: {
  name: string;
  layout: PropertyLayout;
  properties: readonly Property[];
  source: ComponentSource;
  idPrefix: string;
}) => {
  const named = (names: readonly string[]) =>
    names.flatMap((each) =>
      properties.filter((property) => property.name === each),
    );
  return (
    <Reference
      headings={['Name', 'Type', 'Default']}
      groups={layout.groups.map(({ title, names, isOpen }) => ({
        id: `${idPrefix}-${sectionId(title)}`,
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
      {layout.main.length > 0 && (
        <PropertyRows
          label={name}
          source={source}
          properties={named(layout.main)}
        />
      )}
    </Reference>
  );
};
PropertyReference.displayName = 'PropertyReference';

/**
 * A component's API: its properties and its parts', then the types they use. A page with a `base` lists its own part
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
      {!isHook(doc) && (
        <Subsection title={doc.name}>
          <PropertyReference
            name={doc.name}
            layout={doc.properties}
            properties={api.properties}
            source={source}
            idPrefix='properties'
          />
        </Subsection>
      )}
      {doc.parts?.map(({ name, summary, properties }) => (
        <Subsection key={name} title={name}>
          <p className='text-canvas-foreground max-w-prose text-sm leading-6'>
            <InlineText text={summary} />
          </p>
          <PropertyReference
            name={name}
            layout={properties}
            properties={
              api.parts.find((part) => part.name === name)?.properties ?? []
            }
            source={source}
            idPrefix={`properties-${sectionId(name)}`}
          />
        </Subsection>
      ))}
      {api.functions.length > 0 && (
        <Subsection title='Functions'>
          <Reference
            groups={api.functions.map(({ name, summary }) => ({
              id: `function-${sectionId(name)}`,
              title: name,
              isOpen: true,
              content: (
                <div className='flex flex-col gap-3 px-4 py-3 text-sm leading-6'>
                  <p className='max-w-prose'>
                    <InlineText text={summary} />
                  </p>
                  <CodeBlock
                    code={source.functions[name] ?? []}
                    label={`Signature of ${name}`}
                  />
                </div>
              ),
            }))}
          />
        </Subsection>
      )}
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
