import { HeatmapChart } from '@skonkwerks/patina';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 12 }, (_, index) => index + 8);

/** A sample: most orders around noon and in the late afternoon, fewer at the weekend. */
const ordersAt = (day: number, hour: number) =>
  Math.round(
    (day < 5 ? 1 : 0.45) *
      (70 * Math.exp(-((hour - 12) ** 2) / 4) +
        50 * Math.exp(-((hour - 17) ** 2) / 5) +
        ((day * 7 + hour * 3) % 11)),
  );

const SERIES = {
  name: 'Orders',
  data: DAYS.flatMap((y, day) =>
    HOURS.map((hour) => ({
      x: `${String(hour)}:00`,
      y,
      value: ordersAt(day, hour),
    })),
  ),
};

const OrdersByHour = () => (
  <HeatmapChart
    aria-label='Orders by weekday and hour'
    series={SERIES}
    emptyState='No orders this week'
  />
);
OrdersByHour.displayName = 'OrdersByHour';

export default OrdersByHour;
