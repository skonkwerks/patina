import {
  declarationOf,
  type PackageApi,
  STEP,
  summaryOf,
  textUntil,
  typeOf,
  wordsOf,
} from './apireference.js';

/** One property of a type, as its page lists it. */
export type Property = Readonly<{
  name: string;
  /** Its type as the source writes it, on one line. */
  type: string;
  isRequired: boolean;
  /** What it is when it is left out, in the words of its comment, where the comment says. */
  defaultText: string | undefined;
  description: string;
}>;

/** A type a component's properties use, with its own properties. */
export type PropertyType = Readonly<{
  name: string;
  summary: string;
  properties: readonly Property[];
}>;

/** A word a component shows or says on its own, which an app can replace. */
export type Word = Readonly<{
  name: string;
  /** What it says in English. */
  english: string | undefined;
  description: string;
}>;

/** All a component's page lists from the package's source. */
export type ComponentApi = Readonly<{
  properties: readonly Property[];
  types: readonly PropertyType[];
  words: readonly Word[];
}>;

/** The sentence that states a default on its own, which a page shows apart from the description. */
const STATED_DEFAULT = /\s*\bDefaults to (.+?)\.(?=\s|$)/;

/** What a comment says a property is when it is left out. */
const defaultIn = (description: string) =>
  (STATED_DEFAULT.exec(description) ??
    /(`[^`]+`|\d+) by default/.exec(description) ??
    /(`[^`]+`) \(the default/.exec(description) ??
    /(?:^|[:;.] )([^:;.]+?) (?:by default|unless given)/.exec(
      description,
    ))?.[1];

const MEMBER =
  /\s*(?:(\/\*\*.*?\*\/)\s*)?(?:readonly )?(?:'([^']+)'|(\w+))(\??):\s*/sy;

/** The properties written in the braces of an object type. It throws on one it cannot read. */
const membersIn = (written: string): Property[] => {
  // The last property of an object on one line has no semicolon of its own.
  const body = /;\s*$/.test(written) ? written : `${written};`;
  const members: Property[] = [];
  let at = 0;
  while (/[^\s;]/.test(body.slice(at))) {
    MEMBER.lastIndex = at;
    const match = MEMBER.exec(body);
    const start = MEMBER.lastIndex;
    const type = match === null ? undefined : textUntil(body, start, ';');
    if (match === null || type === undefined) {
      throw new Error(`Cannot read a property at: ${body.slice(at, at + 80)}`);
    }
    const [, comment = '', quoted, plain = '', optional] = match;
    const description = wordsOf(comment);
    members.push({
      name: quoted ?? plain,
      type: type
        .replaceAll(/\n\s*\* /g, ' ')
        .replaceAll(/\s+/g, ' ')
        .replace(/^\| /, '')
        .trim(),
      isRequired: optional === '',
      // A choice of yes or no left out is no, unless its comment says otherwise.
      defaultText:
        defaultIn(description) ??
        (optional === '?' && type.trim() === 'boolean' ? '`false`' : undefined),
      description: description.replace(STATED_DEFAULT, '').trim(),
    });
    at = start + type.length + 1;
  }
  return members;
};

/** A type's text apart: what stands in its outermost braces, and what stands outside them. */
const bracesOf = (text: string) => {
  const bodies: string[] = [];
  let outside = '';
  let depth = 0;
  let opened = 0;
  for (const match of text.matchAll(new RegExp(STEP.source, 'gs'))) {
    const [token] = match;
    if (token === '{') {
      opened = depth === 0 ? match.index + 1 : opened;
      depth += 1;
    } else if (token === '}') {
      depth -= 1;
      if (depth === 0) {
        bodies.push(text.slice(opened, match.index));
      }
    } else if (depth === 0 && !token.startsWith('/')) {
      outside += token;
    }
  }
  return { bodies, outside };
};

/** A property with the values its type stands for, where that is a plain choice such as `Layer`. */
const spelledOut = (api: PackageApi, property: Property): Property => {
  const text = /^[A-Z]\w+$/.test(property.type)
    ? typeOf(api, property.type)?.text.replace(/^.*?=\s*/s, '')
    : undefined;
  return text !== undefined &&
    /^[|\s]*'[\w-]+'(?:\s*\|\s*'[\w-]+')+$/.test(text)
    ? { ...property, type: text.replaceAll(/\s+/g, ' ').replace(/^\| /, '') }
    : property;
};

/**
 * One property from the forms a type gives it. A form with a comment is the one people write; a
 * property any form may leave out is not required.
 */
const merged = (forms: readonly Property[]): Property[] => {
  const written = forms.find((form) => form.description !== '') ?? forms[0];
  return written === undefined
    ? []
    : [{ ...written, isRequired: forms.every((form) => form.isRequired) }];
};

/** A type's properties, with those of the package's types it is put together from. */
export const propertiesOf = (api: PackageApi, name: string): Property[] => {
  const declaration = typeOf(api, name);
  if (declaration === undefined) {
    return [];
  }
  const { bodies, outside } = bracesOf(
    declaration.text.replace(/^.*?=\s*/s, ''),
  );
  const all = [
    ...bodies.flatMap(membersIn),
    ...[...outside.matchAll(/\b[A-Z]\w+\b/g)].flatMap(([type]) =>
      propertiesOf(api, type),
    ),
  ];
  return [...new Set(all.map((each) => each.name))].flatMap((each) =>
    merged(all.filter((property) => property.name === each)).map((property) =>
      spelledOut(api, property),
    ),
  );
};

/** The types a component's properties name, then those these name, each with its properties. */
const typesUsed = (
  api: PackageApi,
  component: string,
  properties: readonly Property[],
) => {
  const found = new Map<string, PropertyType>();
  const follow = (from: readonly Property[]) => {
    for (const { type } of from) {
      for (const [name] of type.matchAll(/\b[A-Z]\w+\b/g)) {
        const declaration = typeOf(api, name);
        if (
          name.startsWith(component) &&
          declaration !== undefined &&
          !found.has(name)
        ) {
          const own = propertiesOf(api, name);
          found.set(name, {
            name,
            summary: summaryOf(declaration.comment),
            properties: own,
          });
          follow(own);
        }
      }
    }
  };
  follow(properties);
  return [...found.values()].filter((type) => type.properties.length > 0);
};

const wordsIn = (api: PackageApi, group: string): Word[] => {
  const type = propertiesOf(api, 'Messages').find(
    (property) => property.name === group,
  )?.type;
  return type === undefined
    ? []
    : membersIn(bracesOf(type).bodies[0] ?? '').map(({ name, description }) => {
        const [, before = description, english] =
          /^(.*?): "(.+)"\.?$/s.exec(description) ?? [];
        return {
          name,
          english,
          description: before.endsWith('.') ? before : `${before}.`,
        };
      });
};

/** What a component's page lists: its properties, the types they use, and its own words. */
export const componentApi = (api: PackageApi, name: string): ComponentApi => {
  if (declarationOf(api, name) === undefined) {
    throw new Error(`The package has no component named ${name}`);
  }
  const properties = propertiesOf(api, `${name}Props`);
  return {
    properties,
    types: typesUsed(api, name, properties),
    words: wordsIn(api, `${name.charAt(0).toLowerCase()}${name.slice(1)}`),
  };
};
