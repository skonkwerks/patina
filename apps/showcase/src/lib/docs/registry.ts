import { areaChartDoc } from './areachart.js';
import { areaRangeChartDoc } from './arearangechart.js';
import { barChartDoc } from './barchart.js';
import { boardDoc } from './board.js';
import { bubbleChartDoc } from './bubblechart.js';
import { cartesianChartDoc } from './cartesianchart.js';
import { columnChartDoc } from './columnchart.js';
import { gaugeDoc } from './gauge.js';
import { laneChartDoc } from './lanechart.js';
import { lineChartDoc } from './linechart.js';
import { pieChartDoc } from './piechart.js';
import { pipelineDoc } from './pipeline.js';
import { scatterChartDoc } from './scatterchart.js';
import { segmentedBarDoc } from './segmentedbar.js';
import { sparklineDoc } from './sparkline.js';
import { statDoc } from './stat.js';
import { timelineChartDoc } from './timelinechart.js';
import { timeRangePickerDoc } from './timerangepicker.js';
import type { ComponentDoc } from './types.js';

/** The components that have a page of their own, each after the page it is part of. */
export const componentDocs: readonly ComponentDoc[] = [
  cartesianChartDoc,
  lineChartDoc,
  areaChartDoc,
  areaRangeChartDoc,
  columnChartDoc,
  barChartDoc,
  scatterChartDoc,
  bubbleChartDoc,
  pieChartDoc,
  laneChartDoc,
  timelineChartDoc,
  segmentedBarDoc,
  gaugeDoc,
  sparklineDoc,
  statDoc,
  pipelineDoc,
  boardDoc,
  timeRangePickerDoc,
];

/** The pages about one way each to use a component, such as a chart of one type. */
export const variantsOf = (doc: ComponentDoc) =>
  componentDocs.filter((each) => each.base === doc.slug);
