/** One theme an app offers: the id `data-patina-theme` takes, and its name for people. */
export type ThemeOption<T extends string = string> = Readonly<{
  /** The theme's id, the value of `data-patina-theme` on <html>, such as `nord`. */
  id: T;
  /** The theme's name, as a person reads it in the picker, such as "Nord". */
  name: string;
}>;

/**
 * Patina's built-in themes, each by the id its file in `themes/` takes it under, with its name. An
 * app offers some, all, or none of them, beside themes of its own:
 * `[...BUILT_IN_THEMES, { id: 'acme', name: 'Acme' }]`.
 */
export const BUILT_IN_THEMES = [
  { id: 'patina', name: 'Patina' },
  { id: 'catppuccin', name: 'Catppuccin' },
  { id: 'nord', name: 'Nord' },
  { id: 'rosepine', name: 'Rosé Pine' },
  { id: 'primer', name: 'Primer' },
  { id: 'cobalt', name: 'Cobalt' },
] as const satisfies readonly ThemeOption[];

/**
 * The theme in use: the one the person chose, while the app still offers it, and the app's default
 * until they choose or once their choice is gone from the list. The app remembers the choice where
 * it keeps its other preferences, and sets the theme in use as `data-patina-theme` on <html>, as it
 * does the `dark` class for `ThemeMode`; Patina stores nothing.
 */
export const themeInUse = <T extends string>(
  themes: readonly ThemeOption<T>[],
  chosen: string | null,
  defaultTheme: NoInfer<T>,
): T => themes.find((theme) => theme.id === chosen)?.id ?? defaultTheme;
