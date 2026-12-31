/** A place as an SVG path writes it, to a hundredth of a pixel. */
export const at = (value: number) => String(Math.round(value * 100) / 100);
