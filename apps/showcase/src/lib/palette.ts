/** The site's palette: colors with names of their own, shown by the gallery and the front page. */
export const palette = [
  { color: '#d20f39', name: 'Cherry' },
  { color: '#fe640b', name: 'Tangerine' },
  { color: '#df8e1d', name: 'Honey' },
  { color: '#40a02b', name: 'Fern' },
  { color: '#179299', name: 'Lagoon' },
  { color: '#1e66f5', name: 'Ocean' },
  { color: '#8839ef', name: 'Violet' },
] as const;

/** A color's name in the palette, from its hex text in any case, or nothing for a color it lacks. */
export const paletteName = (hex: string): string | undefined =>
  palette.find((entry) => entry.color === hex.toLowerCase())?.name;
