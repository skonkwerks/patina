/** A piece of code in a guide: its language, its text, and the file it belongs in or what it is. */
export type GuideCode = Readonly<{
  language: 'css' | 'html' | 'sh' | 'tsx';
  title: string;
  text: string;
}>;

/** A part of a guide: its texts, then its code and its table, each where it has one. */
export type GuidePart = Readonly<{
  title: string;
  /** Paragraphs. Code is in backticks, and links to other sites are `[words](address)`. */
  texts?: readonly string[];
  code?: readonly GuideCode[];
  table?: Readonly<{
    headings: readonly [string, string];
    rows: readonly (readonly [string, string])[];
  }>;
}>;

/** A guide's address on the site, and its page's file name. */
export type GuideSlug = 'ssr' | 'vite';

/** A page that explains a subject that is not one component's. */
export type Guide = Readonly<{
  slug: GuideSlug;
  title: string;
  summary: string;
  sections: readonly (GuidePart &
    Readonly<{
      parts?: readonly GuidePart[];
    }>)[];
}>;
