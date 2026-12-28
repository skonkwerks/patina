/** A word that can give an initial: one that starts with a letter or a digit, not a mark. */
const INITIAL_WORD = /^[\p{L}\p{N}]/u;

/** A character that can stand as an initial: a letter, a digit or an emoji. */
const INITIAL_CHARACTER = /[\p{L}\p{N}\p{Extended_Pictographic}]/u;

/** The first character of a word as a reader counts characters: a letter with its accents. */
const firstGrapheme = (word: string, segmenter: Intl.Segmenter) =>
  segmenter.segment(word)[Symbol.iterator]().next().value?.segment ?? '';

/**
 * A text's characters as a reader counts them, a letter with its accents or a joined emoji as one.
 */
export const graphemesOf = (text: string, locale: string): readonly string[] =>
  Array.from(
    new Intl.Segmenter(locale, { granularity: 'grapheme' }).segment(text),
    ({ segment }) => segment,
  );

/**
 * A name's initials, as an avatar draws them when it has no picture: the first character of its
 * first word and of its last, upper-cased in the locale ("Ana Silva" → ["A", "S"], "Cher" → ["C"]).
 * A character is a grapheme, so an accented letter or a joined emoji stays whole. Words that start
 * with neither a letter nor a digit, such as "(she/her)", are passed over. A name with no such word
 * gives the first letter, digit or emoji in it ("(guest)" → ["G"], "🐱" → ["🐱"]), and a name with
 * none, such as "" or "???", gives none.
 */
export const nameInitials = (
  name: string,
  locale: string,
): readonly string[] => {
  const segmenter = new Intl.Segmenter(locale, { granularity: 'grapheme' });
  const words = name.trim().split(/\s+/u).filter(Boolean);
  const initialWords = words.filter((word) => INITIAL_WORD.test(word));
  const [first] = initialWords;
  if (first === undefined) {
    const own = graphemesOf(name, locale).find((character) =>
      INITIAL_CHARACTER.test(character),
    );
    return own === undefined ? [] : [own.toLocaleUpperCase(locale)];
  }
  const last = initialWords.length > 1 ? initialWords.at(-1) : undefined;
  return [first, last]
    .filter((word): word is string => word !== undefined)
    .map((word) => firstGrapheme(word, segmenter).toLocaleUpperCase(locale));
};
