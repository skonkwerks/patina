import { readdirSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { agentGuideFiles, readPackageApi } from '../../../agentguide.js';
import { componentSource } from '../../../componentdocs.js';
import { catalog } from '../catalog.js';
import { sectionId } from '../gallery.js';
import { componentApi } from '../properties.js';
import { codeText } from './code.js';
import { inlineParts } from './inline.js';
import { isHook, pageApi } from './pageapi.js';
import { componentDocs } from './registry.js';
import type { PropertyLayout } from './types.js';

const PAGES = new URL('../../pages/components/', import.meta.url);
const source = readPackageApi();

describe.each(componentDocs)('the page $slug', (doc) => {
  const api = pageApi(source, doc);
  const namesOf = ({ main, groups }: PropertyLayout) => [
    ...main,
    ...groups.flatMap((group) => group.names),
  ];
  const described = [
    { layout: doc.properties, properties: api.properties },
    ...(doc.parts ?? []).map((part, at) => ({
      layout: part.properties,
      properties: api.parts[at]?.properties ?? [],
    })),
  ];

  it('lists every property of the component and its parts, each once', () => {
    for (const { layout, properties } of described) {
      expect(namesOf(layout).sort()).toEqual(
        properties.map(({ name }) => name).sort(),
      );
    }
  });

  it('describes every type it names', () => {
    expect(api.types.map(({ name }) => name)).toEqual(
      expect.arrayContaining([...(doc.types ?? [])]),
    );
  });

  it('shows every required property without opening a group', () => {
    for (const { layout, properties } of described) {
      const required = properties
        .filter(({ isRequired }) => isRequired)
        .map(({ name }) => name);
      expect(layout.main).toEqual(expect.arrayContaining(required));
    }
  });

  it('recommends only what the package exports, or a property of its own', () => {
    const named = doc.alternatives.flatMap(({ use }) =>
      [...use.matchAll(/`([a-z]*[A-Z]\w*)`/g)].map(([, name = '']) => name),
    );
    const own = componentApi(source, doc.name).properties.map(
      ({ name }) => name,
    );
    expect(
      named.filter((name) => !source.exported.has(name) && !own.includes(name)),
    ).toEqual([]);
  });

  it('says what every function does', () => {
    expect(api.functions.map(({ name }) => name)).toEqual(doc.functions ?? []);
    expect(
      api.functions
        .filter(({ summary }) => summary.length < 10)
        .map(({ name }) => name),
    ).toEqual([]);
  });

  it('says what every property, type and word is', () => {
    const undescribed = [
      ...described.flatMap(({ properties }) => properties),
      ...api.types.flatMap((type) => type.properties),
      ...api.words,
    ].filter(({ description }) => description.length < 10);
    expect(undescribed.map(({ name }) => name)).toEqual([]);
    expect(
      api.types.filter(({ summary }) => summary === '').map(({ name }) => name),
    ).toEqual([]);
    expect(api.words.length > 0).toBe(doc.words !== undefined);
  });

  it('shows every example its folder has', () => {
    const files = readdirSync(new URL(`${doc.slug}/examples/`, PAGES)).map(
      (name) => name.replace('.tsx', ''),
    );
    expect(doc.examples.map(({ file }) => file).sort()).toEqual(files.sort());
  });

  it('gives each part an id of its own', () => {
    const ids = [
      ...doc.examples.map(({ title }) => title),
      ...doc.interactions.map(({ title }) => title),
      ...api.types.map(({ name }) => name),
      'Usage',
      'Examples',
      'Interaction',
      'Accessibility',
      'API',
      doc.name,
      ...(doc.parts ?? []).map(({ name }) => name),
      'Types',
      'Functions',
      ...api.functions.map(({ name }) => `function-${name}`),
      'Localization',
    ].map(sectionId);
    expect(ids.filter((id, at) => ids.indexOf(id) !== at)).toEqual([]);
  });

  it('colors its code and types, and changes none of their text', async () => {
    const { importCode, examples, types, links } = await componentSource(doc);
    expect(codeText(importCode)).toBe(
      `import { ${[doc.name, ...api.parts.map(({ name }) => name)].join(', ')} } from '@skonkwerks/patina';`,
    );
    for (const code of Object.values(examples)) {
      expect(new Set(code.flat().map(([kind]) => kind)).size).toBeGreaterThan(
        3,
      );
      expect(codeText(code)).toMatch(
        isHook(doc)
          ? new RegExp(`\\b${doc.name}(<\\w+>)?\\(`)
          : new RegExp(
              `<(${[doc, ...(doc.parts ?? [])].map(({ name }) => name).join('|')})|\\b(${(doc.functions ?? [doc.name]).join('|')})\\(`,
            ),
      );
      expect(codeText(code)).not.toContain('displayName');
    }
    for (const { type } of described.flatMap(({ properties }) => properties)) {
      expect(codeText(types[type] ?? [])).toBe(type);
    }
    // A type stands apart as a piece of its own, which is what makes it a link.
    for (const [text, code] of Object.entries(types)) {
      const pieces = code.flat().map(([, piece]) => piece);
      expect(pieces).toEqual(
        expect.arrayContaining(
          Object.keys(links).filter((name) =>
            new RegExp(`\\b${name}\\b`).test(text),
          ),
        ),
      );
    }
  });

  it('is found by search and has the same content for coding agents', () => {
    expect(catalog.map(({ name }) => name)).toContain(doc.name);
    const text = agentGuideFiles().get(`components/${doc.slug}.md`) ?? '';
    for (const { title } of doc.examples) {
      expect(text).toContain(`### ${title}\n`);
    }
    for (const name of described.flatMap(({ layout }) => namesOf(layout))) {
      expect(text).toContain(`\n- \`${name}\``);
    }
    expect(text).not.toContain('displayName');
  });
});

describe('a property read from the source', () => {
  const { properties, types } = componentApi(source, 'PieChart');
  const named = (name: string) =>
    properties.find((property) => property.name === name);

  it('has its type, whether it is required, and what it is when left out', () => {
    expect(named('series')).toMatchObject({
      type: 'PieChartSeries | null',
      isRequired: true,
      defaultText: undefined,
    });
    expect(named('chartHeight')?.defaultText).toBe('240');
    expect(named('hasLegend')?.defaultText).toBe('`true`');
    expect(named('isFullHeight')?.defaultText).toBe('`false`');
    expect(named('layer')?.type).toBe("'canvas' | 'surface' | 'overlay'");
  });

  it('is not required where one form of the type leaves it out', () => {
    expect(named('aria-label')).toMatchObject({
      type: 'string',
      isRequired: false,
    });
    expect(named('pendingText')?.isRequired).toBe(false);
  });

  it('leads to the types it uses, and those they use', () => {
    expect(types.map(({ name }) => name)).toEqual(
      expect.arrayContaining(['PieChartSeries', 'PieChartSegment']),
    );
  });
});

describe('a type with parameters', () => {
  it('is a choice of its forms, past the defaults of its parameters', () => {
    const { types } = componentApi(source, 'PropertyFilter');
    expect(
      types.find(({ name }) => name === 'PropertyFilterProperty')?.definition,
    ).toBe(
      'PropertyFilterTextProperty<K> | PropertyFilterNumberProperty<K> | PropertyFilterEnumProperty<K>',
    );
  });
});

describe('a documentation text', () => {
  it('has its code and its links apart from its words', () => {
    expect(inlineParts('Use `a` or [this](https://a.test/b).')).toEqual([
      { kind: 'text', text: 'Use ' },
      { kind: 'code', text: 'a' },
      { kind: 'text', text: ' or ' },
      { kind: 'link', text: 'this', href: 'https://a.test/b' },
      { kind: 'text', text: '.' },
    ]);
  });
});
