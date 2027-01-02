import { createHighlighter } from 'shiki';
import { expect, it } from 'vitest';

import { createShikiHighlight } from '@skonkwerks/patina';

it("colors code with Shiki's own highlighter", async () => {
  const highlighter = await createHighlighter({
    langs: ['tsx', 'css', 'json', 'python'],
    themes: [],
  });
  const highlight = createShikiHighlight(highlighter);
  const kindOf = (code: string, language: string, text: string) =>
    highlight(code, language)
      ?.flat()
      .find((token) => token.text.trim() === text)?.kind;
  const tsx =
    '// A note\nconst total = add(12, \'a\');\nconst a = <div id="b" />;';
  expect(
    highlight(tsx, 'tsx')?.map((line) => line.map(({ text }) => text).join('')),
  ).toEqual(tsx.split('\n'));
  expect(kindOf(tsx, 'tsx', '// A note')).toBe('comment');
  expect(kindOf(tsx, 'tsx', 'const')).toBe('keyword');
  expect(kindOf(tsx, 'tsx', 'add')).toBe('name');
  expect(kindOf(tsx, 'tsx', '12')).toBe('constant');
  expect(kindOf(tsx, 'tsx', "'a'")).toBe('string');
  expect(kindOf(tsx, 'tsx', 'div')).toBe('name');
  expect(kindOf(tsx, 'ts', 'const')).toBeUndefined();
  expect(kindOf('def run():\n  return None', 'python', 'run')).toBe('name');
  expect(kindOf('def run():\n  return None', 'python', 'return')).toBe(
    'keyword',
  );
  expect(kindOf('a { color: red; }', 'css', 'color')).toBe('name');
});
