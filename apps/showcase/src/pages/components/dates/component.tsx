import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import Calendars from './calendars.js';
import DateAndTime from './dateandtime.js';
import Pickers from './pickers.js';

const DatesPage = () => (
  <GalleryPage group='/components/dates'>
    <Example
      title='Date and time fields'
      description='A start date and a start time'
      hint='Type each part, or step it with the arrow keys.'
    >
      <DateAndTime />
    </Example>
    <Example
      title='Date pickers'
      description='A due date and the dates of a trip'
      hint='Type a date, or open the calendar with the button at the end of the field.'
    >
      <Pickers />
    </Example>
    <Example
      title='Calendars'
      description='An appointment day, and a stay across two months'
      hint='For the stay, press its first day and then its last.'
    >
      <Calendars />
    </Example>
  </GalleryPage>
);
DatesPage.displayName = 'DatesPage';

export default DatesPage;
