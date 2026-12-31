import { describe, expect, it } from 'vitest';

import { agentGuideFiles } from '../../agentguide.js';
import { examplesOf, SITE } from './agentguide.js';
import { AGENT_LINE } from './agentline.js';
import { catalog, notInGallery } from './catalog.js';
import { REACT_ARIA_PAGES } from './reactaria.js';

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
    expect(textOf('reference/Toggle.md')).toContain(
      "Built on React Aria's [ToggleButton](https://react-aria.adobe.com/ToggleButton.md).",
    );
  });

  it('describes every component and its props', () => {
    const undescribed = [
      ...catalog,
      ...notInGallery.map((name) => ({ name, parts: [] })),
    ].flatMap(({ name, parts = [] }) => {
      const text = textOf(`reference/${name}.md`);
      const isDescribed = (heading: string) =>
        new RegExp(`^#+ ${heading}\\n\\n[^#\\n].{20}`, 'm').test(text);
      return [
        ...(isDescribed(name) ? [] : [`${name}: no description`]),
        // A hook has a signature, and no props.
        ...(text.includes(`type ${name}Props`) || /^use[A-Z]/.test(name)
          ? []
          : [`${name}: no props`]),
        ...parts
          .filter((part) => !isDescribed(part))
          .map((part) => `${name}: ${part} has no description`),
      ];
    });
    expect(undescribed).toEqual([]);
  });

  it('follows a component’s props to the types and the looks they use', () => {
    const chart = textOf('reference/CartesianChart.md');
    expect(chart).toContain('export type CartesianChartAreaRangeSeries');
    expect(chart).toContain('A filled band between a lower and an upper value');
    expect(textOf('reference/Button.md')).toContain(
      "//   tone: 'neutral' | 'primary' | 'destructive'",
    );
  });

  it('says in a sentence what each of Patina’s own components is', () => {
    const lines = textOf('llms.txt')
      .split("## Patina's own components")[1]
      ?.split('\n## ')[0]
      ?.match(/^- .*$/gm);
    expect(lines?.length).toBeGreaterThan(40);
    expect(lines?.filter((line) => !/\.md\): .{20,}\.$/.test(line))).toEqual(
      [],
    );
  });

  it('lists the hooks and functions, and every color token', () => {
    const functions = textOf('reference/functions.md');
    for (const name of ['useCollection', 'useSidePanel', 'showToast']) {
      expect(functions).toContain(`## ${name}\n\n`);
    }
    expect(functions).not.toContain('Styles\n\n');
    expect(textOf('themes.md')).toContain('surface-foreground-muted');
  });

  it('has the line for an agent file the front page gives', () => {
    expect(textOf('guide.md')).toContain(`\n${AGENT_LINE}\n`);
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
