import { describe, expect, it } from 'vitest';

import { guideMarkdown } from './markdown.js';
import { guideCode, guides } from './registry.js';

describe.each(guides)('the $title guide', (guide) => {
  it('titles each piece of code once, which its page finds it by', () => {
    const titles = guideCode(guide).map(({ title }) => title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('has all its parts and code in its Markdown', () => {
    const markdown = guideMarkdown(guide);
    const missing = [
      ...guide.sections.flatMap((section) => [
        `## ${section.title}`,
        ...(section.parts ?? []).map((part) => `### ${part.title}`),
      ]),
      ...guideCode(guide).map(({ text }) => text),
    ].filter((text) => !markdown.includes(text));
    expect(missing).toEqual([]);
  });
});
