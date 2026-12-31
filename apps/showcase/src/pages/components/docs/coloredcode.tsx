import { Link } from '@skonkwerks/patina';

import type { Code, CodeKind } from '../../../lib/docs/code.js';
import { sectionId } from '../../../lib/gallery.js';

/** The theme's own colors, so code reads in every theme, light and dark. */
const COLORS: Readonly<Record<CodeKind, string | undefined>> = {
  plain: undefined,
  keyword: 'text-error',
  name: 'text-info',
  constant: 'text-warning',
  string: 'text-success',
  comment: 'text-surface-foreground-muted',
};

/** Code in its colors, each name in `linked` a link to its part of the page. */
export const ColoredCode = ({
  code,
  linked,
}: {
  code: Code;
  linked?: ReadonlySet<string>;
}) =>
  code.flatMap((line, row) => [
    ...(row > 0 ? ['\n'] : []),
    ...line.map(([kind, text], at) => {
      // The code never changes while it is shown, so a piece's place is its key.
      const key = `${String(row)}:${String(at)} ${text}`;
      return linked?.has(text) ? (
        <Link key={key} href={`#${sectionId(text)}`}>
          {text}
        </Link>
      ) : (
        <span key={key} className={COLORS[kind]}>
          {text}
        </span>
      );
    }),
  ]);
ColoredCode.displayName = 'ColoredCode';
