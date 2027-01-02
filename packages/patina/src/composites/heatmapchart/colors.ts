import type { Layer } from '../../internal/layer.js';
import type { HeatmapChartColorScale } from './types.js';

/** The weakest color of a scale of one color, in percent: a low value is still not the background. */
const WEAKEST = 12;
/** How much of the text's color makes the neutral middle of a scale of two colors, in percent. */
const NEUTRAL = 10;

/** One step of a scale with thresholds; an open end is undefined. */
export type ColorStep = Readonly<{
  from: number | undefined;
  to: number | undefined;
  color: string;
}>;

export type ColorScale = Readonly<{
  min: number;
  max: number;
  /** The neutral value, where it is between `min` and `max`. */
  midpoint: number | undefined;
  colorOf: (value: number) => string;
  /** The values between `min` and `max` at which a continuous scale turns to another color. */
  turns: readonly number[];
  /** The steps, or none for a continuous scale. */
  steps: readonly ColorStep[] | undefined;
}>;

const clamp = (value: number, least: number, most: number) =>
  Math.min(Math.max(value, least), most);

const mix = (color: string, percent: number, base: string) =>
  `color-mix(in oklab, ${color} ${String(Math.round(percent * 100) / 100)}%, ${base})`;

/** The color at a share from 0 to 1 of a list of colors that blend into each other. */
const blendAt = (colors: readonly string[], share: number) => {
  const place = share * (colors.length - 1);
  const index = Math.min(Math.floor(place), colors.length - 1);
  const from = colors[index] ?? '';
  const to = colors[index + 1];
  return to === undefined || place === index
    ? from
    : mix(to, (place - index) * 100, from);
};

/**
 * Maps values to colors, mixed in the page from the theme's own, so they follow the theme and the
 * mode. One color grows from the layer's background; with a midpoint, two grow from a neutral gray,
 * each by the distance from it, on one scale for both sides.
 */
export const colorScaleOf = (
  values: readonly number[],
  {
    min: givenMin,
    max: givenMax,
    midpoint,
    thresholds,
    colors: given = [],
    highColor = 'var(--patina-clr-chart-1)',
    lowColor = 'var(--patina-clr-chart-2)',
  }: HeatmapChartColorScale,
  layer: Layer,
): ColorScale => {
  // Not spread into a call, whose arguments have a limit that a large grid can pass.
  let [least, most] = [Infinity, -Infinity];
  for (const value of values) {
    least = Math.min(least, value);
    most = Math.max(most, value);
  }
  if (values.length === 0) {
    [least, most] = [0, 0];
  }
  const min = givenMin ?? Math.min(least, givenMax ?? least);
  const max = Math.max(givenMax ?? most, min);
  const layerColor = `var(--patina-clr-${layer})`;
  const neutral = mix(
    `var(--patina-clr-${layer}-foreground)`,
    NEUTRAL,
    layerColor,
  );

  /** The color at a strength from 0 to 1, or from -1 below a midpoint. */
  const colorAt = (strength: number) => {
    if (given.length > 0) {
      return blendAt(
        given,
        midpoint === undefined ? strength : (strength + 1) / 2,
      );
    }
    return midpoint === undefined
      ? mix(highColor, WEAKEST + (100 - WEAKEST) * strength, layerColor)
      : mix(
          strength < 0 ? lowColor : highColor,
          Math.abs(strength) * 100,
          neutral,
        );
  };

  const middle =
    midpoint !== undefined && midpoint > min && midpoint < max
      ? midpoint
      : undefined;
  if (thresholds !== undefined && thresholds.length > 0) {
    const bounds = [...new Set(thresholds)].sort((a, b) => a - b);
    const ends = [undefined, ...bounds].map((from, index) => ({
      from,
      to: bounds[index],
    }));
    const below = ends.filter(
      ({ to }) => midpoint !== undefined && to !== undefined && to <= midpoint,
    ).length;
    const above = ends.filter(
      ({ from }) =>
        midpoint !== undefined && from !== undefined && from >= midpoint,
    ).length;
    const strengthOf = (index: number) => {
      if (midpoint === undefined) {
        return index / (ends.length - 1);
      }
      if (index < below) {
        return (index - below) / below;
      }
      const fromAbove = index - (ends.length - above);
      // The step around the midpoint is neutral.
      return fromAbove < 0 ? 0 : (fromAbove + 1) / above;
    };
    /** The app's own colors go by the step alone, whatever the midpoint. */
    const stepColor = (index: number) => {
      if (given.length === 0) {
        return colorAt(strengthOf(index));
      }
      return given.length === ends.length
        ? (given[index] ?? '')
        : blendAt(given, index / (ends.length - 1));
    };
    const steps = ends.map((end, index) => ({
      ...end,
      color: stepColor(index),
    }));
    const last = stepColor(ends.length - 1);
    return {
      min,
      max,
      midpoint: middle,
      turns: [],
      steps,
      colorOf: (value) =>
        steps.find(({ to }) => to !== undefined && value < to)?.color ?? last,
    };
  }

  // Values that are all equal are the highest there are, unless the app says where the lowest is.
  const alone = givenMin !== undefined && givenMax === undefined ? 0 : 1;
  // One distance for both sides, so an equal strength is an equal distance.
  const reach =
    midpoint === undefined
      ? max - min
      : Math.max(Math.abs(max - midpoint), Math.abs(midpoint - min));
  const turns =
    given.length > 1
      ? given.map((_, index) => {
          const share = index / (given.length - 1);
          return midpoint === undefined
            ? min + share * reach
            : midpoint + (2 * share - 1) * reach;
        })
      : middle === undefined
        ? []
        : [middle];
  return {
    min,
    max,
    midpoint: middle,
    turns: turns.filter((value) => value > min && value < max),
    steps: undefined,
    colorOf: (value) => {
      const within = clamp(value, min, max);
      if (midpoint === undefined) {
        return colorAt(reach === 0 ? alone : (within - min) / reach);
      }
      return colorAt(reach === 0 ? 0 : (within - midpoint) / reach);
    },
  };
};

/**
 * Black or white, whichever reads on `color`: the luminance (`y`) at which both have the same contrast,
 * at least 4.5:1, divides them. A browser without relative colors keeps the text's own color.
 */
export const inkOn = (color: string) => {
  const isDark = 'clamp(0, (0.179 - y) * 99999, 1)';
  return `color(from ${color} xyz-d65 calc(0.9505 * ${isDark}) calc(1 * ${isDark}) calc(1.089 * ${isDark}))`;
};
