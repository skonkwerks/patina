/**
 * What a piece of code is, which determines its color: `name` is a function, a type, a tag or an
 * attribute, and `constant` is a number or another fixed value.
 */
export type CodeTokenKind =
  'keyword' | 'name' | 'constant' | 'string' | 'comment';

/** A piece of a line of code. Without a `kind`, it has the color of the text. */
export type CodeToken = Readonly<{ text: string; kind?: CodeTokenKind }>;

/** A line of code, without its line break. */
export type CodeLine = readonly CodeToken[];

/**
 * Splits code into lines of tokens. Returns `undefined` when it cannot, such as for an unknown
 * language, and the code is displayed without colors.
 */
export type CodeHighlight = (
  code: string,
  language: string | undefined,
) => readonly CodeLine[] | undefined;

/** Code without the line break most files end with, which starts no line of its own. */
export const withoutLastBreak = (code: string) => code.replace(/\r?\n$/, '');

/** Code without colors. */
export const plainLines = (code: string): readonly CodeLine[] =>
  withoutLastBreak(code)
    .split(/\r?\n/)
    .map((text) => [{ text }]);
