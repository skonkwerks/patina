import { describe, expect, it } from 'vitest';

import { catalog, type CatalogEntry } from './catalog.js';
import {
  searchComponents,
  sectionLink,
  whereShown,
} from './componentsearch.js';
import { componentDocs } from './docs/registry.js';

/** The names a search finds, best first. */
const found = (query: string) =>
  searchComponents(query).map((entry) => entry.name);

describe('searchComponents', () => {
  it('leads a chart type to its own page, and its component to the whole', () => {
    const [line] = searchComponents('line chart');
    const [whole] = searchComponents('CartesianChart');
    expect(
      [line, whole].map((entry) => entry && sectionLink(entry).to),
    ).toEqual(['/components/linechart', '/components/cartesianchart']);
  });

  it('lists every component and chart type by name while nothing is typed', () => {
    const names = found('  ');
    expect(names).toHaveLength(
      catalog.length +
        componentDocs.filter(({ base }) => base !== undefined).length,
    );
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  it('puts the component a name names first, in any case', () => {
    expect(found('Avatar')[0]).toBe('Avatar');
    expect(found('avatargroup')[0]).toBe('AvatarGroup');
    expect(found('TABLE')[0]).toBe('Table');
  });

  it('finds a component by the words of its name', () => {
    expect(found('avatar group')[0]).toBe('AvatarGroup');
    expect(found('date range picker')[0]).toBe('DateRangePicker');
    expect(found('date picker')[0]).toBe('DatePicker');
  });

  it('finds a component by the start of a word as it is typed', () => {
    expect(found('carou')[0]).toBe('Carousel');
    expect(found('breadc')[0]).toBe('Breadcrumbs');
  });

  it('forgives a typo', () => {
    expect(found('avtar')[0]).toBe('Avatar');
    expect(found('chekbox')[0]).toBe('Checkbox');
    expect(found('datepicer')[0]).toBe('DatePicker');
    expect(found('tooltp')[0]).toBe('Tooltip');
  });

  it('finds a component by another name for it', () => {
    expect(found('accordion')[0]).toBe('Disclosure');
    expect(found('modal')[0]).toBe('Dialog');
    expect(found('snackbar')[0]).toBe('ToastRegion');
    expect(found('facepile')[0]).toBe('AvatarGroup');
    expect(found('typeahead')[0]).toBe('ComboBox');
    expect(found('dropdown')).toContain('Select');
  });

  it("finds a component by one of its parts' names", () => {
    expect(found('cell')).toContain('Table');
    expect(found('submenu')).toContain('Menu');
  });

  it('finds nothing for words no component goes by', () => {
    expect(found('zxqvw')).toEqual([]);
  });
});

describe('where a component is shown', () => {
  it('is its gallery page and section, linked by the section id', () => {
    const groups = catalog.find((entry) => entry.name === 'AvatarGroup');
    expect(groups && whereShown(groups)).toEqual(['People', 'Avatar groups']);
    expect(groups && sectionLink(groups)).toEqual({
      to: '/components/people',
      hash: 'avatar-groups',
    });
  });

  it('is the sample app for one with neither a section nor a page of its own', () => {
    const page: CatalogEntry = {
      name: 'Example',
      aliases: [],
      page: '/tracker',
    };
    expect(whereShown(page)).toEqual(['Sample app']);
    expect(sectionLink(page)).toEqual({
      to: '/tracker',
      hash: undefined,
    });
  });
});
