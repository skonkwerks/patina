/**
 * A date or time as `Intl` writes it, with an ordinary space for each narrow or thin one. Node
 * writes "4:00 PM" and "Dec 2 – 4" with such spaces where Chromium writes ordinary ones, so the same
 * text would differ between a page rendered on the server and the browser that hydrates it.
 */
export const withPlainSpaces = (text: string) =>
  text.replaceAll(/[\u2009\u202F]/g, ' ');
