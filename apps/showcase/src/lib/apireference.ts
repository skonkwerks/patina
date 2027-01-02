/**
 * Patina's source read for its reference: what a component, a function or a type is, in the words
 * of its own comment, and the type as it is written. The source is formatted by Prettier and
 * documented throughout, so its text says all a reader needs, and needs no compiler.
 */

/** Something a module declares at its top level. */
type Declaration = Readonly<{
  name: string;
  isType: boolean;
  /** The module's path from the package's `src/`, such as `stat/component.tsx`. */
  file: string;
  /** Its comment as it is written, or an empty string. */
  comment: string;
  /** Its text, from `export` or `type` to the end of the statement. */
  text: string;
}>;

/** The package's declarations, and the names its one entry exports. */
export type PackageApi = Readonly<{
  declarations: readonly Declaration[];
  exported: ReadonlySet<string>;
}>;

const PAIRS: Readonly<Record<string, number>> = {
  '(': 1,
  '[': 1,
  '{': 1,
  ')': -1,
  ']': -1,
  '}': -1,
};
// A comment, a string, a template or any one character: what a scan steps over, so a bracket in
// words is none.
export const STEP =
  /\/\*.*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|=>|./gsy;

/** The text from `start` up to the first `end` outside every bracket, or `undefined`. */
export const textUntil = (source: string, start: number, end: ';' | '=>') => {
  let depth = 0;
  STEP.lastIndex = start;
  for (let step = STEP.exec(source); step !== null; step = STEP.exec(source)) {
    const [token] = step;
    if (depth === 0 && token === end) {
      return source.slice(start, step.index);
    }
    if (depth === 0 && token === ';') {
      return undefined;
    }
    depth += PAIRS[token] ?? 0;
  }
  return undefined;
};

const DECLARATION = /^(?:export )?(type|const) (\w+)/gm;

const declarationsIn = (file: string, source: string): Declaration[] =>
  [...source.matchAll(DECLARATION)].flatMap((match) => {
    const [, keyword, name = ''] = match;
    const isType = keyword === 'type';
    // A function is told by its signature; a value or a look by its whole text.
    const text =
      (isType ? undefined : textUntil(source, match.index, '=>')) ??
      textUntil(source, match.index, ';');
    if (text === undefined) {
      return [];
    }
    const before = source.slice(0, match.index);
    const opening = before.endsWith('*/\n') ? before.lastIndexOf('/**') : -1;
    return [
      {
        name,
        isType,
        file,
        comment: opening < 0 ? '' : before.slice(opening).trim(),
        text: text.trim(),
      },
    ];
  });

/** The module an import names, from the importing module's path, in the package's `src/`. */
const moduleAt = (
  sources: ReadonlyMap<string, string>,
  from: string,
  specifier: string,
) => {
  const path = new URL(specifier, `file:///${from}`).pathname
    .slice(1)
    .replace(/\.js$/, '');
  return [`${path}.ts`, `${path}.tsx`].find((each) => sources.has(each));
};

const namesExported = (
  sources: ReadonlyMap<string, string>,
  file: string,
): string[] => {
  const source = sources.get(file) ?? '';
  return [
    ...[...source.matchAll(/^export (?:type|const) (\w+)/gm)].map(
      (match) => match[1] ?? '',
    ),
    ...[...source.matchAll(/^export (?:type )?\{([^}]*)\}/gm)].flatMap(
      (match) =>
        (match[1] ?? '')
          .split(',')
          .map((name) =>
            name
              .trim()
              .replace(/^type /, '')
              .split(' as ')
              .at(-1),
          )
          .filter((name) => name !== undefined && name !== ''),
    ),
    ...[...source.matchAll(/^export \* from '(\.[^']+)'/gm)].flatMap(
      (match) => {
        const target = moduleAt(sources, file, match[1] ?? '');
        return target === undefined ? [] : namesExported(sources, target);
      },
    ),
  ].filter((name) => name !== undefined);
};

/** Reads the package from its modules' sources, by their paths from `src/`. */
export const readApi = (sources: ReadonlyMap<string, string>): PackageApi => ({
  declarations: [...sources].flatMap(([file, source]) =>
    declarationsIn(file, source),
  ),
  exported: new Set(namesExported(sources, 'index.ts')),
});

/** A comment's words, without its stars, its lines joined where the source only wraps them. */
export const wordsOf = (comment: string) =>
  comment
    .replace(/^\/\*\*?/, '')
    .replace(/\*\/$/, '')
    .split('\n')
    .map((line) => line.replace(/^\s*\* ?/, '').trimEnd())
    .join('\n')
    .trim()
    .replaceAll(/(?<!\n)\n(?!\n|\s*(?:-|\d+\.) )\s*/g, ' ');

/** The first sentence of a comment. */
export const summaryOf = (comment: string) =>
  /^.*?\.(?=\s|$)/s.exec(wordsOf(comment))?.[0].replaceAll(/\s+/g, ' ') ?? '';

const find = (api: PackageApi, name: string, from?: string) => {
  const named = api.declarations.filter((each) => each.name === name);
  return (
    named.find((each) => each.file === from) ??
    named.find(() => api.exported.has(name)) ??
    named[0]
  );
};

/** The declaration of a component or a function the package exports, if it is Patina's own. */
export const declarationOf = (api: PackageApi, name: string) => {
  const found = find(api, name);
  return found?.isType === false ? found : undefined;
};

/** The declaration of one of the package's types. */
export const typeOf = (api: PackageApi, name: string) => {
  const found = find(api, name);
  return found?.isType === true ? found : undefined;
};

/** A look's options (`tone: 'neutral' | 'info'`), from its `tv` call, one a line. */
const optionsOf = (look: Declaration) => {
  const start = look.text.indexOf('\n  variants: {');
  if (start < 0) {
    return '';
  }
  const inside = look.text.indexOf('{', start) + 1;
  const variants =
    /^.*?(?=\n {2}\},)/s.exec(look.text.slice(inside))?.[0] ?? '';
  const lines = [
    ...variants.matchAll(/^ {4}(\w+): \{(.*?)(?:^ {4}\}| \}),?$/gms),
  ].map(([, option = '', body = '']) => {
    // A value's own key, not a slot's inside it: on the option's line, or one step in.
    const values = body.includes('\n')
      ? [...body.matchAll(/^ {6}'?([\w-]+)'?:/gm)]
      : [...body.matchAll(/(?:^|, )\s*'?([\w-]+)'?:/g)];
    return `//   ${option}: ${values
      .map(([, value = '']) =>
        /^(?:true|false)$/.test(value) ? value : `'${value}'`,
      )
      .join(' | ')}`;
  });
  return `// The options of ${look.name}:\n${lines.join('\n')}`;
};

/**
 * The types that describe `names`, as the source writes them: each one's props, then every type of
 * the package's those refer to, and the options of a look a type takes its props from.
 */
export const typesOf = (api: PackageApi, names: readonly string[]) => {
  const found = new Map<string, string>();
  const add = (name: string, from?: string) => {
    const declaration = find(api, name, from);
    if (declaration === undefined || found.has(name)) {
      return;
    }
    const { isType, comment, text, file } = declaration;
    if (!isType) {
      if (name.endsWith('Styles')) {
        found.set(name, optionsOf(declaration));
      }
      return;
    }
    found.set(name, `${comment === '' ? '' : `${comment}\n`}${text};`);
    const code = text.replaceAll(/\/\*.*?\*\/|'[^'\n]*'/gs, '');
    for (const [, look, type] of code.matchAll(
      /typeof (\w+)|\b([A-Z]\w+)\b/g,
    )) {
      add(look ?? type ?? '', file);
    }
  };
  for (const name of names) {
    add(name);
  }
  return [...found.values()].filter((text) => text !== '').join('\n\n');
};
