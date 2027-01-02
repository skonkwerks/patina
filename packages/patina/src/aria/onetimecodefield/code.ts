/** The characters a code is made of. */
export type CodeCharacters = 'digits' | 'alphanumeric';

const NOT_IN_A_CODE: Record<CodeCharacters, RegExp> = {
  digits: /[^0-9]/g,
  alphanumeric: /[^0-9a-z]/gi,
};

/**
 * The code in a text: a message's "123-456" is 123456, and digits typed full-width, or as
 * an Arabic or a Persian keyboard writes them, are the plain ones.
 */
export const codeIn = (text: string, characters: CodeCharacters) =>
  text
    .normalize('NFKC')
    // In both blocks, a digit's value is the last four bits of its code point.
    .replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (digit) =>
      String(digit.charCodeAt(0) % 16),
    )
    .replace(NOT_IN_A_CODE[characters], '');

/**
 * The code after an edit gave `text`. A complete code stays as it is when a character is added to
 * it, as in an input with a maximum length, so a slip at its start does not push out its end.
 */
export const codeAfterEdit = (
  before: string,
  text: string,
  length: number,
  characters: CodeCharacters,
) => {
  const code = codeIn(text, characters);
  return before.length === length && code.length === length + 1
    ? before
    : code.slice(0, length);
};
