/*
 * For stories only; never built or shipped (`tsconfig.build.json` leaves out `*.testing.ts`).
 *
 * The WCAG contrast ratio of two computed colors, for stories that hold a color pair to a minimum,
 * such as a control's edge against the layer it stands on (3:1, non-text contrast). Both colors are
 * read from `getComputedStyle`, so the story checks what the browser draws: the theme's value
 * through the token the component uses.
 */

/** The sRGB channels of a computed `rgb()` or `rgba()` color, 0 to 255; opaque colors only. */
const channels = (color: string): [number, number, number] => {
  const match = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(color);
  if (match === null) {
    throw new Error(`Not a computed rgb() color: ${color}`);
  }
  const [, red, green, blue, alpha] = match;
  if (alpha !== undefined && Number(alpha) !== 1) {
    throw new Error(`A translucent color has no contrast of its own: ${color}`);
  }
  return [Number(red), Number(green), Number(blue)];
};

type Triple = readonly [number, number, number];

/** The linear light of an sRGB channel, 0 to 255. */
const linearOf = (channel: number) => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

/** The linear light of a computed color's channels, 0 to 1. */
const linear = (color: string): Triple => {
  const [red, green, blue] = channels(color);
  return [linearOf(red), linearOf(green), linearOf(blue)];
};

/** WCAG relative luminance. */
const luminance = (color: string) => {
  const [red, green, blue] = linear(color);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/** The contrast ratio of two opaque computed colors, from 1 to 21. */
export const contrastRatio = (first: string, second: string) => {
  const [lighter, darker] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
};

/**
 * The opaque color the browser paints for computed colors stacked bottom first, such as a selected
 * row's translucent tint over the surface under it: a canvas paints them, so any color syntax the
 * browser computes (`oklab()` from Tailwind's opacity modifier included) is composited as drawn.
 */
export const paintedColor = (...layers: string[]) => {
  const context = document.createElement('canvas').getContext('2d');
  if (context === null) {
    throw new Error('No 2D canvas to paint the colors on.');
  }
  for (const layer of layers) {
    context.fillStyle = layer;
    context.fillRect(0, 0, 1, 1);
  }
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
  return `rgb(${String(red)}, ${String(green)}, ${String(blue)})`;
};

/**
 * The surface an element stands on: the background of the nearest of it and its ancestors that
 * paints one, so a story reads what is drawn behind a part that has no fill of its own, such as a
 * table inside its frame.
 */
export const surfaceBehind = (element: Element) => {
  for (
    let node: Element | null = element;
    node !== null;
    node = node.parentElement
  ) {
    const color = getComputedStyle(node).backgroundColor;
    if (color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') {
      return color;
    }
  }
  throw new Error('Nothing behind the element paints a background.');
};

/** A 3×3 matrix applied to a color's three channels. */
const times = (
  matrix: readonly [Triple, Triple, Triple],
  [x, y, z]: Triple,
): Triple => {
  const row = ([a, b, c]: Triple) => a * x + b * y + c * z;
  return [row(matrix[0]), row(matrix[1]), row(matrix[2])];
};

/** OKLab, Björn Ottosson's perceptual color space (2020), of linear sRGB light. */
const oklab = (light: Triple): Triple => {
  const [l, m, s] = times(
    [
      [0.4122214708, 0.5363325363, 0.0514459929],
      [0.2119034982, 0.6806995451, 0.1073969566],
      [0.0883024619, 0.2817188376, 0.6299787005],
    ],
    light,
  );
  return times(
    [
      [0.2104542553, 0.793617785, -0.0040720468],
      [1.9779984951, -2.428592205, 0.4505937099],
      [0.0259040371, 0.7827717662, -0.808675766],
    ],
    [Math.cbrt(l), Math.cbrt(m), Math.cbrt(s)],
  );
};

/** A computed color's OKLCH lightness, 0 to 1, and chroma. */
export const lightnessAndChroma = (color: string) => {
  const [lightness, a, b] = oklab(linear(color));
  return { lightness, chroma: Math.hypot(a, b) };
};

/** A color vision deficiency a chart's palette is checked for. */
export type Dichromacy = 'protanopia' | 'deuteranopia';

/**
 * What a reader with each dichromacy sees of linear sRGB light: Machado, Oliveira and Fernandes's
 * physiologically based simulation (2009), at full severity.
 */
const DICHROMACY = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
} as const;

/**
 * Linear light as a reader sees it: with full color vision, or with a dichromacy, kept in gamut.
 */
const seen = (light: Triple, dichromacy?: Dichromacy): Triple => {
  if (dichromacy === undefined) {
    return light;
  }
  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  const [red, green, blue] = times(DICHROMACY[dichromacy], light);
  return [clamp(red), clamp(green), clamp(blue)];
};

/**
 * How far apart two computed colors look: their OKLab distance, ×100 (Delta E), for a reader with
 * full color vision or, given one, a dichromacy.
 */
export const colorDistance = (
  first: string,
  second: string,
  dichromacy?: Dichromacy,
) => {
  const [l1, a1, b1] = oklab(seen(linear(first), dichromacy));
  const [l2, a2, b2] = oklab(seen(linear(second), dichromacy));
  return 100 * Math.hypot(l1 - l2, a1 - a2, b1 - b2);
};

/**
 * The chart palette's rules, as the token contract states them: each hue's OKLCH lightness in
 * each mode and its least chroma, and how far apart each pair of neighbors looks with protanopia
 * or deuteranopia and with full color vision.
 */
export const CHART_PALETTE = {
  lightness: { light: [0.43, 0.78], dark: [0.48, 0.7] },
  chroma: 0.1,
  dichromatDistance: 8,
  distance: 15,
} as const;

/** The non-text contrast an interface component's edge needs against what it stands on. */
export const NON_TEXT_CONTRAST = 3;

/** The contrast text of a normal size needs against what it is drawn on. */
export const TEXT_CONTRAST = 4.5;

/** A computed color in one shadow layer, such as `rgb(1, 2, 3)` or `rgba(0, 0, 0, 0)`. */
const SHADOW_COLOR = /rgba?\([^)]*\)/;

/**
 * The color of a ring drawn as a box shadow (Tailwind's `ring` and `inset-ring`): the one shadow
 * layer with a spread and a color that is not transparent. Tailwind keeps its other layers, empty,
 * in the same shadow.
 */
const ringColor = (boxShadow: string) => {
  // Layers are separated by commas outside parentheses: "rgb(1, 2, 3) 0px 0px 0px 1px inset, …".
  for (const layer of boxShadow.split(/,(?![^(]*\))/)) {
    const color = SHADOW_COLOR.exec(layer)?.[0];
    const lengths = layer.replace(SHADOW_COLOR, '').match(/-?[\d.]+px/g) ?? [];
    const spread = Number.parseFloat(lengths[3] ?? '0');
    if (color !== undefined && spread !== 0 && !color.endsWith(', 0)')) {
      return color;
    }
  }
  throw new Error(`No ring in the box shadow: ${boxShadow}`);
};

/**
 * The color a control's edge is drawn in, as the browser draws it, read by the utility that draws
 * it: a fill (`bg-control-border`, a slider's rail), a ring (`ring-control-border` or
 * `inset-ring-control-border`, a color swatch's or a color track's edge), or a border (the rest).
 */
export const edgeColor = (edge: HTMLElement) => {
  const style = getComputedStyle(edge);
  if (edge.className.includes('bg-control-border')) {
    return style.backgroundColor;
  }
  if (edge.className.includes('ring-control-border')) {
    return ringColor(style.boxShadow);
  }
  return style.borderTopColor;
};
