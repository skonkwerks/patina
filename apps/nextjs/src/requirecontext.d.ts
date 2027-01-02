// The bundler's own function, which Next.js gives no type.
declare namespace NodeJS {
  interface Require {
    context: <T>(
      directory: string,
      useSubdirectories: boolean,
      regExp: RegExp,
    ) => { (path: string): T; keys: () => readonly string[] };
  }
}
