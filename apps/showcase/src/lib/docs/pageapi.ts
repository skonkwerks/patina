import type { PackageApi } from '../apireference.js';
import { sectionId } from '../gallery.js';
import { type ComponentApi, componentApi } from '../properties.js';
import type { ComponentDoc, TypeHref } from './types.js';

/** What a page lists of its component's API: all of it, or on a page with a `base` its own part. */
export const pageApi = (api: PackageApi, doc: ComponentDoc): ComponentApi => {
  const whole = componentApi(api, doc.name, doc.words?.group);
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
  };
};

/** Where each type of a component is described, as seen from a page. */
export const typeLinks = (
  api: PackageApi,
  doc: ComponentDoc,
): Readonly<Record<string, TypeHref>> => {
  const here = new Set(pageApi(api, doc).types.map(({ name }) => name));
  return Object.fromEntries(
    componentApi(api, doc.name).types.flatMap(
      ({ name }): [string, TypeHref][] => {
        if (here.has(name)) {
          return [[name, `#${sectionId(name)}`]];
        }
        return doc.base === undefined
          ? []
          : [[name, `/components/${doc.base}#${sectionId(name)}`]];
      },
    ),
  );
};
