import { HeatmapChart } from '@skonkwerks/patina';

const SERIES = {
  name: 'Signups',
  data: [
    { x: '2026-11', y: 'email', value: 120 },
    { x: '2026-09', y: 'email', value: 84 },
    { x: '2026-10', y: 'email', value: 97 },
    { x: '2026-09', y: 'search', value: 210 },
    { x: '2026-10', y: 'search', value: 188 },
    { x: '2026-11', y: 'search', value: 240 },
  ],
};

const CHANNELS = new Map([
  ['search', 'Search'],
  ['email', 'Email'],
  ['ads', 'Advertising'],
]);

const month = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  timeZone: 'UTC',
});

const X_AXIS = {
  title: 'Month',
  categories: ['2026-09', '2026-10', '2026-11'],
  valueFormatter: (key: string) => month.format(new Date(`${key}-01`)),
};
const Y_AXIS = {
  title: 'Channel',
  categories: [...CHANNELS.keys()],
  valueFormatter: (key: string) => CHANNELS.get(key) ?? key,
};

const SignupsByChannel = () => (
  <HeatmapChart
    aria-label='Signups by channel and month'
    series={SERIES}
    xAxis={X_AXIS}
    yAxis={Y_AXIS}
    emptyState='No signups'
  />
);
SignupsByChannel.displayName = 'SignupsByChannel';

export default SignupsByChannel;
