import type { Scale } from '../../internal/chart/scale.js';
import type { cartesianChartStyles } from './styles.js';

/** What an axis' labels are drawn from. */
export type AxisLabelsProps = Readonly<{
  scale: Scale;
  ticks: readonly number[];
  format: (value: number) => string;
  styles: ReturnType<typeof cartesianChartStyles>;
}>;
