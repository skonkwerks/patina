/** What a component's page shows from source, read and highlighted by `componentdocs.ts`. */
declare module 'virtual:componentdocs/*' {
  const source: import('./lib/docs/types.js').ComponentSource;
  export default source;
}

/** A guide's code, highlighted by `componentdocs.ts`, by the titles of its pieces. */
declare module 'virtual:guides/*' {
  const code: Readonly<Record<string, import('./lib/docs/code.js').Code>>;
  export default code;
}
