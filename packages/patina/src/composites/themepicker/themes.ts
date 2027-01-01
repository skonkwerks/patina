/**
 * A theme of a `ThemePicker`.
 */
export type ThemeOption<T extends string = string> = Readonly<{
  /** The value of `data-patina-theme`, such as `nord`. */
  id: T;
  /** The display name, such as "Nord". */
  name: string;
}>;

/**
 * The themes included in Patina. Import the CSS file of each theme that is used, such as
 * `themes/nord.css`. To add a custom theme, append its `id` and `name`.
 */
export const BUILT_IN_THEMES = [
  { id: 'patina', name: 'Patina' },
  { id: 'catppuccin', name: 'Catppuccin' },
  { id: 'nord', name: 'Nord' },
  { id: 'rosepine', name: 'Rosé Pine' },
  { id: 'primer', name: 'Primer' },
  { id: 'cobalt', name: 'Cobalt' },
  { id: 'flexoki', name: 'Flexoki' },
] as const satisfies readonly ThemeOption[];

/**
 * Returns the stored theme when it is one of `themes`, and `defaultTheme` otherwise. Use it to
 * validate a value from browser storage.
 */
export const themeInUse = <T extends string>(
  themes: readonly ThemeOption<T>[],
  chosen: string | null,
  defaultTheme: NoInfer<T>,
): T => themes.find((theme) => theme.id === chosen)?.id ?? defaultTheme;
