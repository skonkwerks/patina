import { declarationOf, type PackageApi, wordsOf } from '../apireference.js';
import { sectionId } from '../gallery.js';
import { componentApi } from '../properties.js';
import type { ComponentDoc, PageApi, TypeHref } from './types.js';

/** The API of a page's component and of its parts, each type they use once. */
const wholeApi = (api: PackageApi, doc: ComponentDoc): PageApi => {
  const own = componentApi(api, doc.name, doc.words?.group, doc.types);
  const parts = (doc.parts ?? []).map(({ name }) => ({
    name,
    ...componentApi(api, name),
  }));
  const types = [own, ...parts].flatMap((each) => each.types);
  return {
    ...own,
    types: types.filter(
      ({ name }, at) => types.findIndex((each) => each.name === name) === at,
    ),
    parts: parts.map(({ name, properties }) => ({ name, properties })),
    functions: (doc.functions ?? []).map((name) => {
      const declaration = declarationOf(api, name);
      if (declaration === undefined || !api.exported.has(name)) {
        throw new Error(`The package exports no function named ${name}`);
      }
      return {
        name,
        summary: wordsOf(declaration.comment),
        signature: declaration.text.replace(/^export /, ''),
      };
    }),
  };
};

/** What a page lists of its component's API: all of it, or on a page with a `base` its own part. */
export const pageApi = (api: PackageApi, doc: ComponentDoc): PageApi => {
  const whole = wholeApi(api, doc);
  if (doc.base === undefined) {
    return whole;
  }
  const listed = new Set([
    ...doc.properties.main,
    ...doc.properties.groups.flatMap((group) => group.names),
  ]);
  return {
    properties: whole.properties.filter(({ name }) => listed.has(name)),
    types: (doc.types ?? []).flatMap((name) =>
      whole.types.filter((type) => type.name === name),
    ),
    words: doc.words === undefined ? [] : whole.words,
    parts: whole.parts,
    functions: whole.functions,
  };
};

/** Whether a page is about a hook, which has a signature and no properties. */
export const isHook = (doc: ComponentDoc) => /^use[A-Z]/.test(doc.name);

/** Where each type of a component is described, as seen from a page. */
export const typeLinks = (
  api: PackageApi,
  doc: ComponentDoc,
): Readonly<Record<string, TypeHref>> => {
  const here = new Set(pageApi(api, doc).types.map(({ name }) => name));
  return Object.fromEntries(
    wholeApi(api, doc).types.flatMap(({ name }): [string, TypeHref][] => {
      if (here.has(name)) {
        return [[name, `#${sectionId(name)}`]];
      }
      return doc.base === undefined
        ? []
        : [[name, `/components/${doc.base}#${sectionId(name)}`]];
    }),
  );
};
