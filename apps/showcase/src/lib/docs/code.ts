/** What a piece of code is, which decides its color; `plain` takes the text's own. */
export type CodeKind =
  'plain' | 'keyword' | 'name' | 'constant' | 'string' | 'comment';

/** Code as its pieces, line by line, so a page colors it with no highlighter of its own. */
export type Code = readonly (readonly (readonly [CodeKind, string])[])[];

/** The code as text, such as to copy it. */
export const codeText = (code: Code) =>
  code.map((line) => line.map(([, text]) => text).join('')).join('\n');
