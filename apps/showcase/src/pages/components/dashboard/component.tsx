import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import OrdersByHour from '../heatmapchart/examples/basic.js';
import Arranged from './arranged.js';
import FigureTrends from './figuretrends.js';
import LeadFigure from './leadfigure.js';
import PartsOfAWhole from './partsofawhole.js';
import Pie from './pie.js';
import Ranking from './ranking.js';
import Shares from './shares.js';
import Spread from './spread.js';
import StackedTrend from './stackedtrend.js';
import Stages from './stages.js';
import StatGrid from './statgrid.js';
import Swimlanes from './swimlanes.js';
import ThreeMeasures from './threemeasures.js';
import Timeline from './timeline.js';
import Trend from './trend.js';

const DashboardPage = () => (
  <GalleryPage group='/components/dashboard'>
    <Example
      title='Stages'
      description='Things moving through steps in order, under a sentence on where they stand'
      hint='Turn on the busy day: the empty stages fill in. In a narrow window the stages stack.'
      docs='pipeline'
    >
      <Stages />
    </Example>
    <Example
      title='Lead figure'
      description='The number that matters most, with the rest beside it'
      docs='stat'
    >
      <LeadFigure />
    </Example>
    <Example
      title='A board people arrange'
      description='Charts and figures that are moved, resized, taken off and added back, and kept for the next visit'
      hint='Drag an item by its handle, or by its corner to resize it. The board’s cells light up as you do, so you can count how much of the width the item takes: two of the six columns are a third. Or press the handle and use the arrow keys or the arrows. Remove an item and it waits under Add item, from which it is dragged or added. Narrow the window: the board has fewer columns, and remembers its own arrangement for them. Your arrangement is saved in this browser.'
      docs='board'
    >
      <Arranged />
    </Example>
    <Example
      title='Line chart'
      docs='linechart'
      description='Two lines against a target over the range chosen in the chart’s filter row, the hour still in progress dashed'
      hint='Choose a shorter range: the chart keeps only its hours. The sample’s clock stands at 8 PM UTC on December 1, 2026. Its times are on your own clock, or in UTC if you choose it under Absolute range. In the chart, the arrow keys move the crosshair and Enter pins the tooltip. Drag across it to zoom, or use its Zoom button.'
    >
      <Trend />
    </Example>
    <Example
      title='Area range chart'
      docs='arearangechart'
      description='The typical delivery and the slow one, the gap between them shaded'
      hint='Hide p95 from the legend: the shading goes too, and the axis fits p50 alone. Link a band to every line its edges trace, as this one is to p50 and p95; linked to one, it would still draw the line you hid. A range with no lines of its own, such as a normal range, needs no link and gets its own legend item.'
    >
      <Spread />
    </Example>
    <Example
      title='Stacked column chart'
      docs='columnchart'
      description='Each day’s orders by channel, stacked to the day’s whole'
      hint='Choose the channels shown from the list or from the legend: they are one choice.'
    >
      <StackedTrend />
    </Example>
    <Example
      title='Horizontal bar chart'
      docs='barchart'
      description='Horizontal bars with room for long names, each with its likely range'
    >
      <Ranking />
    </Example>
    <Example
      title='Bubble chart'
      docs='bubblechart'
      description='Bubbles placed by price and rating, their areas the sales'
    >
      <ThreeMeasures />
    </Example>
    <Example
      title='Sparklines'
      description='Each figure over the week that led to it, its latest value marked'
      docs='sparkline'
    >
      <FigureTrends />
    </Example>
    <Example
      title='Heatmap'
      docs='heatmapchart'
      description='Orders for each hour of each weekday, the busiest in the strongest color'
      hint='Point at a cell for its value, or move between the cells with the arrow keys.'
    >
      <OrdersByHour />
    </Example>
    <Example
      title='Pie chart'
      docs='piechart'
      description='A week’s orders by channel, each slice with its name and number beside it'
      hint='Point at a slice for its share, or press it to pin the tooltip. Hide a channel from the legend and the others fill the whole.'
    >
      <Pie />
    </Example>
    <Example
      title='Donut chart'
      docs='piechart'
      description='How each order ended, with their number in the middle'
      hint='Hide a part from the legend: the percentages and the figure in the middle follow. The orders lost are too few to see at their true size, so their slice is drawn at the least that shows, and the legend has the true figure. From the keyboard, the arrow keys move from slice to slice and Enter pins the tooltip.'
    >
      <Shares />
    </Example>
    <Example
      title='Swimlane chart'
      description='The bikes in each depot’s 16 spaces through an afternoon, and the trips that moved them'
      hint='Press anywhere in the chart to choose a time: each depot’s name shows what it had, and the list under the chart follows. Press the same place again, or Enter, to pin the tooltip. From the keyboard, the arrow keys go from one change to the next. Drag across it to zoom. Hide a depot from the legend: the bikes it sent are short arrows, so none goes unseen.'
      docs='lanechart'
    >
      <Swimlanes />
    </Example>
    <Example
      title='Timeline chart'
      description='A shop’s jobs through a morning, each against its 15 minute target, and the releases between them'
      hint='Press a row, its name or its bar, to see that run under the chart. Point at a bar for its times, or at a mark on it for a step. Drag across the chart to zoom: only the runs in that stretch stay. From the keyboard, Up and Down move from run to run and Left and Right through one’s steps. The run still open grows as time passes in a live page.'
      docs='timelinechart'
    >
      <Timeline />
    </Example>
    <Example
      title='Segmented bar'
      description='A bar of the parts and a legend naming each, a zero included'
      docs='segmentedbar'
    >
      <PartsOfAWhole />
    </Example>
    <Example
      title='Stat grid'
      description='Independent figures of equal weight, each at its full size'
      hint='Narrow the window: a stat that no longer fits goes on to the next line, and every figure keeps its size.'
      docs='stat'
    >
      <StatGrid />
    </Example>
  </GalleryPage>
);
DashboardPage.displayName = 'DashboardPage';

export default DashboardPage;
