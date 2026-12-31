import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import DatesOnly from './datesonly.js';
import InTimeZone from './intimezone.js';
import RelativeAndAbsolute from './relativeandabsolute.js';
import RelativeOnly from './relativeonly.js';
import WithRule from './withrule.js';

const TimeRangePage = () => (
  <GalleryPage group='/components/timerange'>
    <Example
      title='Relative and absolute ranges'
      docs='timerangepicker'
      description='A choice of both, and the start and end a query would take'
      hint='Choose one of the ranges that end now, or Absolute range for two dates and times: pick the days in the calendar, or type them, on your own clock or in UTC. That choice is only for typing and reading: the picker always gives the app UTC, as the last line under it shows. This page remembers it for your next visit. Nothing changes until Apply. For the picker in a chart’s filter row, see the trend on the Dashboard page.'
    >
      <RelativeAndAbsolute />
    </Example>
    <Example
      title='Relative ranges alone'
      docs='timerangepicker'
      description='For a page that always shows the latest'
      hint='Custom range takes any number of any unit.'
    >
      <RelativeOnly />
    </Example>
    <Example
      title='Absolute ranges in one time zone'
      docs='timerangepicker'
      description='Two times on a New York shop’s clock, saved in UTC'
      hint='The picker names the zone under the times, and offers no other, since the hours are the shop’s.'
    >
      <InTimeZone />
    </Example>
    <Example
      title='Dates alone'
      docs='timerangepicker'
      description='Whole days, the last one included'
    >
      <DatesOnly />
    </Example>
    <Example
      title='A limit on the range'
      docs='timerangepicker'
      description='At most 31 days, checked on Apply'
      hint='Choose the last 90 days and press Apply: the picker says why it cannot, and stays open.'
    >
      <WithRule />
    </Example>
  </GalleryPage>
);
TimeRangePage.displayName = 'TimeRangePage';

export default TimeRangePage;
