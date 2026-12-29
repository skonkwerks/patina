import { describe, expect, it } from 'vitest';

import { agentGuideFiles } from '../../agentguide.js';
import { examplesOf, REACT_ARIA_PAGES, SITE } from './agentguide.js';
import { catalog } from './catalog.js';

const files = agentGuideFiles();
const textOf = (path: string) => files.get(path) ?? '';

describe('the guide for agents', () => {
  it('names every component the gallery shows in the index and on its page', () => {
    const missing = catalog.flatMap(({ name, parts = [], page, section }) => {
      const guide = page === '/tracker' ? 'guide.md' : `${page.slice(1)}.md`;
      return [
        ...[name, ...parts]
          .filter((each) => !textOf('llms.txt').includes(`\`${each}\``))
          .map((each) => `llms.txt: ${each}`),
        ...(textOf(guide).includes(name) ? [] : [`${guide}: ${name}`]),
        ...(section === undefined || textOf(guide).includes(`\n## ${section}\n`)
          ? []
          : [`${guide}: ${section}`]),
      ];
    });
    expect(missing).toEqual([]);
  });

  it('links only to files the site has', () => {
    const links = [...textOf('llms.txt').matchAll(/\]\((https:[^)]+)\)/g)].map(
      (match) => match[1] ?? '',
    );
    const own = links.filter((link) => link.startsWith(SITE));
    expect(own).toHaveLength(files.size - 1);
    expect(
      own.filter((link) => !files.has(link.slice(SITE.length + 1))),
    ).toEqual([]);
  });

  it('links a component to the React Aria page it is built on', () => {
    const names = catalog.map((entry) => entry.name);
    expect(
      Object.keys(REACT_ARIA_PAGES).filter((name) => !names.includes(name)),
    ).toEqual([]);
    expect(textOf('components/actions.md')).toContain(
      "Built on React Aria's [ToggleButton](https://react-aria.adobe.com/ToggleButton.md).",
    );
  });

  it('gives an example its module, and what the examples share once', () => {
    const page = textOf('components/dashboard.md');
    expect(page).toContain("aria-label='Time to pack an order'");
    expect(page.split("aria-label='Best sellers'")).toHaveLength(2);
    expect(textOf('components/actions.md')).toContain(
      "const variants = ['solid', 'outline', 'ghost', 'link'] as const;",
    );
  });

  it('stops on an example it cannot read, rather than leave it out', () => {
    expect(() =>
      examplesOf("  <Example title='A' description='B'>\n  </Example>\n"),
    ).toThrow('Read 0 of a page');
    expect(() =>
      examplesOf('    <Example title={name}>\n    </Example>\n'),
    ).toThrow('no plain title');
  });
});
