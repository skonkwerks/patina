import {
  type CodeHighlight,
  type CodeTokenKind,
  withoutLastBreak,
} from './tokens.js';

/**
 * The scopes of each kind, as TextMate grammars name the parts of code. They are broad on purpose:
 * a more specific scope wins over a broader one, and five colors need few distinctions.
 */
const SCOPES: Readonly<Record<CodeTokenKind, readonly string[]>> = {
  comment: ['comment', 'punctuation.definition.comment'],
  string: [
    'string',
    'constant.character.escape',
    'constant.other.symbol',
    'markup.inserted',
    'markup.inline.raw',
  ],
  constant: [
    'constant',
    'variable.language',
    'variable.other.constant',
    'support.constant',
  ],
  keyword: [
    'keyword',
    'storage',
    'punctuation.definition.template-expression',
    'markup.deleted',
  ],
  name: [
    'entity.name',
    'entity.other.attribute-name',
    'entity.other.inherited-class',
    'support.function',
    'support.class',
    'support.type',
    'markup.heading',
  ],
};

/**
 * The color that stands for each kind in the theme given to Shiki, which answers with colors alone.
 * None is ever drawn.
 */
const COLORS: Readonly<Record<CodeTokenKind, string>> = {
  comment: '#000001',
  string: '#000002',
  constant: '#000003',
  keyword: '#000004',
  name: '#000005',
};

const KINDS: readonly CodeTokenKind[] = [
  'comment',
  'string',
  'constant',
  'keyword',
  'name',
];

const THEME = {
  name: 'patina-kinds',
  type: 'dark' as const,
  colors: { 'editor.foreground': '#000000', 'editor.background': '#ffffff' },
  settings: [
    { settings: { foreground: '#000000', background: '#ffffff' } },
    ...KINDS.map((kind) => ({
      scope: [...SCOPES[kind]],
      settings: { foreground: COLORS[kind] },
    })),
    // The operators and the code inside a template string are plain, within a keyword or a string.
    {
      scope: ['keyword.operator', 'meta.template.expression'],
      settings: { foreground: '#000000' },
    },
    // Operators that are words, such as `typeof`.
    {
      scope: ['keyword.operator.new', 'keyword.operator.expression'],
      settings: { foreground: COLORS.keyword },
    },
  ],
};

/** The parts of a Shiki highlighter that `createShikiHighlight` uses. */
export type ShikiHighlighter<Language = string> = {
  getLoadedLanguages(): string[];
  loadThemeSync(theme: typeof THEME): void;
  codeToTokensBase(
    code: string,
    options: { lang: Language; theme: typeof THEME },
  ): readonly (readonly Readonly<{
    content: string;
    color?: string | undefined;
  }>[])[];
};

/**
 * Makes the `highlight` function of a `CodeBlock` from a [Shiki](https://shiki.style) highlighter,
 * which the app installs and creates with the languages it needs. The colors are those of the
 * Patina theme. Code in a language that is not loaded is displayed without colors.
 */
export const createShikiHighlight = <Language>(
  highlighter: ShikiHighlighter<Language>,
): CodeHighlight => {
  highlighter.loadThemeSync(THEME);
  const isLoaded = (language: string): language is string & Language =>
    highlighter.getLoadedLanguages().includes(language);
  return (code, language) => {
    if (language === undefined || !isLoaded(language)) {
      return undefined;
    }
    return highlighter
      .codeToTokensBase(withoutLastBreak(code), {
        lang: language,
        theme: THEME,
      })
      .map((line) =>
        line.map(({ content, color }) => {
          const kind = KINDS.find((each) => COLORS[each] === color);
          return kind === undefined
            ? { text: content }
            : { text: content, kind };
        }),
      );
  };
};
