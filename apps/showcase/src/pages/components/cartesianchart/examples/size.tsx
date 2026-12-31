import { CartesianChart } from '@skonkwerks/patina';

const ORDERS = Array.from({ length: 48 }, (_, hour) => 20 + ((hour * 7) % 31));

const ScrollingOrders = () => (
  <CartesianChart
    aria-label='Orders by hour over two days'
    series={[{ type: 'column', name: 'Orders', data: ORDERS }]}
    chartHeight={180}
    chartMinWidth={960}
    xAxis={{ title: 'Hours since opening' }}
    yAxis={{ title: 'Orders' }}
    emptyState='No orders'
  />
);
ScrollingOrders.displayName = 'ScrollingOrders';

export default ScrollingOrders;
