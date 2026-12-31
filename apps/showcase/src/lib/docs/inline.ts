/** A piece of a documentation text: plain words, code, or a link. */
export type InlinePart =
  | Readonly<{ kind: 'text' | 'code'; text: string }>
  | Readonly<{ kind: 'link'; text: string; href: `https://${string}` }>;

/** A text's pieces: `code` in backticks, links to other sites written `[words](address)`, and the words between. */
export const inlineParts = (text: string): readonly InlinePart[] =>
  text
    .split(/(`[^`]+`|\[[^\]]+\]\(https:\/\/[^)]+\))/)
    .filter((part) => part !== '')
    .map((part): InlinePart => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 1) {
        return { kind: 'code', text: part.slice(1, -1) };
      }
      const link = /^\[([^\]]+)\]\(https:\/\/([^)]+)\)$/.exec(part);
      return link === null
        ? { kind: 'text', text: part }
        : {
            kind: 'link',
            text: link[1] ?? '',
            href: `https://${link[2] ?? ''}`,
          };
    });
