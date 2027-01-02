import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { createCssVariablesTheme, createHighlighter } from 'shiki';
import type { Plugin } from 'vite';

import { PACKAGE, packageSources, PAGES } from './agentguide.js';
import { readApi } from './src/lib/apireference.js';
import type { Code, CodeKind } from './src/lib/docs/code.js';
import { importLine, shownCode } from './src/lib/docs/markdown.js';
import { pageApi, typeLinks } from './src/lib/docs/pageapi.js';
import { componentDocs } from './src/lib/docs/registry.js';
import type { ComponentDoc, ComponentSource } from './src/lib/docs/types.js';
import { guideCode, guides } from './src/lib/guides/registry.js';
import type { GuideCode } from './src/lib/guides/types.js';

/**
 * A module whose name starts with this gives a component's page what it shows from source
 * (`virtual:componentdocs/piechart`): its API, read from the package, and all its code, colored.
 */
const MODULE = 'virtual:componentdocs/';

/** A module whose name starts with this gives a guide's page its code, colored, by its titles. */
const GUIDE_MODULE = 'virtual:guides/';

/** The kinds of code, by the names Shiki's own theme of CSS variables gives them. */
const KINDS: ReadonlyMap<string, CodeKind> = new Map([
  ['var(--code-token-keyword)', 'keyword'],
  ['var(--code-token-function)', 'name'],
  ['var(--code-token-constant)', 'constant'],
  ['var(--code-token-string)', 'string'],
  ['var(--code-token-string-expression)', 'string'],
  ['var(--code-token-comment)', 'comment'],
]);

const createHighlight = async () => {
  const theme = createCssVariablesTheme({
    name: 'kinds',
    variablePrefix: '--code-',
  });
  const highlighter = await createHighlighter({
    langs: ['css', 'html', 'sh', 'tsx'],
    themes: [theme],
  });
  /** `before` is code that sets the scene, such as for a type that stands on its own. */
  return (
    text: string,
    before?: string,
    lang: GuideCode['language'] = 'tsx',
  ): Code =>
    highlighter
      .codeToTokens(text, {
        lang,
        theme: 'kinds',
        ...(before === undefined ? undefined : { grammarContextCode: before }),
      })
      .tokens.map((line) =>
        line.map(({ color, content }) => [
          KINDS.get(color ?? '') ?? 'plain',
          content,
        ]),
      );
};

// The highlighter takes a moment to start, and one serves every page.
let highlight: ReturnType<typeof createHighlight> | undefined;

/** An example's file, by its module's name. */
const exampleFile = (doc: ComponentDoc, file: string) =>
  new URL(`components/${doc.slug}/examples/${file}.tsx`, PAGES);

/** What a component's page shows from source, as the source is now. */
export const componentSource = async (
  doc: ComponentDoc,
  sources = packageSources(),
): Promise<ComponentSource> => {
  highlight ??= createHighlight();
  const colored = await highlight;
  const read = readApi(sources);
  const api = pageApi(read, doc);
  const types = [
    ...api.properties,
    ...api.parts.flatMap((part) => part.properties),
    ...api.types.flatMap((type) => type.properties),
  ].map(({ type }) => type);
  const definitions = api.types.flatMap(({ definition }) => definition ?? []);
  return {
    api,
    importCode: colored(importLine(doc)),
    examples: Object.fromEntries(
      doc.examples.map(({ file }) => [
        file,
        colored(shownCode(readFileSync(exampleFile(doc, file), 'utf8'))),
      ]),
    ),
    wordsCode: doc.words === undefined ? undefined : colored(doc.words.example),
    functions: Object.fromEntries(
      api.functions.map(({ name, signature }) => [name, colored(signature)]),
    ),
    types: Object.fromEntries(
      [...new Set([...types, ...definitions])].map((type) => [
        type,
        colored(type, 'let a:'),
      ]),
    ),
    links: typeLinks(read, doc),
  };
};

/** A guide's code, colored, by its titles. */
const guideSource = async (
  slug: string,
): Promise<Readonly<Record<string, Code>>> => {
  const guide = guides.find((each) => each.slug === slug);
  if (guide === undefined) {
    throw new Error(`No guide is registered for ${slug}`);
  }
  highlight ??= createHighlight();
  const colored = await highlight;
  return Object.fromEntries(
    guideCode(guide).map(({ title, text, language }) => [
      title,
      colored(text, undefined, language),
    ]),
  );
};

/** Gives each component's page its API and its code, colored while the site is built. */
export const componentDocsSource = (): Plugin => ({
  name: 'patina-component-docs',
  resolveId: (id) =>
    id.startsWith(MODULE) || id.startsWith(GUIDE_MODULE)
      ? `\0${id}`
      : undefined,
  async load(id) {
    if (id.startsWith(`\0${GUIDE_MODULE}`)) {
      const code = await guideSource(id.slice(GUIDE_MODULE.length + 1));
      return `export default ${JSON.stringify(code)};`;
    }
    if (!id.startsWith(`\0${MODULE}`)) {
      return undefined;
    }
    const slug = id.slice(MODULE.length + 1);
    const doc = componentDocs.find((each) => each.slug === slug);
    if (doc === undefined) {
      throw new Error(`No component page is registered for ${slug}`);
    }
    const sources = packageSources();
    // A change to a comment, a type or an example is a change to the page.
    for (const path of sources.keys()) {
      this.addWatchFile(fileURLToPath(new URL(`src/${path}`, PACKAGE)));
    }
    for (const { file } of doc.examples) {
      this.addWatchFile(fileURLToPath(exampleFile(doc, file)));
    }
    return `export default ${JSON.stringify(await componentSource(doc, sources))};`;
  },
});
