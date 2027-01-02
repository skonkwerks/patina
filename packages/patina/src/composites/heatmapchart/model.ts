import type {
  HeatmapChartAxis,
  HeatmapChartCell,
  HeatmapChartSeries,
} from './types.js';

export type Category = Readonly<{ id: string; label: string }>;

/** The grid: its columns and rows in order, and a cell where each two meet. */
export type HeatmapModel = Readonly<{
  columns: readonly Category[];
  rows: readonly Category[];
  /** The cells by row and column; one without data has the value `null`. */
  cells: readonly (readonly HeatmapChartCell[])[];
  /** The values of the cells that have one. */
  values: readonly number[];
  /** What the app's data has wrong, for the developer. */
  warnings: readonly string[];
}>;

const categoriesOf = (
  axis: HeatmapChartAxis | undefined,
  found: readonly string[],
): readonly Category[] =>
  [...new Set(axis?.categories ?? found)].map((id) => ({
    id,
    label: axis?.valueFormatter?.(id) ?? id,
  }));

export const toModel = (
  series: HeatmapChartSeries | null,
  xAxis: HeatmapChartAxis | undefined,
  yAxis: HeatmapChartAxis | undefined,
): HeatmapModel => {
  const data = series?.data ?? [];
  const columns = categoriesOf(
    xAxis,
    data.map(({ x }) => x),
  );
  const rows = categoriesOf(
    yAxis,
    data.map(({ y }) => y),
  );
  const warnings = new Set<string>();
  const known = {
    x: new Set(columns.map(({ id }) => id)),
    y: new Set(rows.map(({ id }) => id)),
  };
  const byRow = new Map<string, Map<string, number | null>>();
  for (const { x, y, value } of data) {
    if (!known.x.has(x) || !known.y.has(y)) {
      warnings.add(
        `HeatmapChart: the cell (${x}, ${y}) is not drawn: its column or row is not in \`categories\`.`,
      );
      continue;
    }
    const row = byRow.get(y) ?? new Map<string, number | null>();
    if (row.has(x)) {
      warnings.add(
        `HeatmapChart: the cell (${x}, ${y}) is given more than once. The last value is drawn.`,
      );
    }
    row.set(x, value !== null && Number.isFinite(value) ? value : null);
    byRow.set(y, row);
  }
  const cells = rows.map((row) =>
    columns.map((column) => ({
      x: column.id,
      y: row.id,
      value: byRow.get(row.id)?.get(column.id) ?? null,
    })),
  );
  return {
    columns,
    rows,
    cells,
    values: cells
      .flat()
      .flatMap(({ value }) => (value === null ? [] : [value])),
    warnings: [...warnings],
  };
};
