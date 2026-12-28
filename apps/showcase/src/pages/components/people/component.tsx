import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import AvatarGroups from './avatargroups.js';
import Avatars from './avatars.js';

const PeoplePage = () => (
  <GalleryPage group='/components/people'>
    <Example
      title='Avatars'
      description='Pictures, initials where there is none, and dots for presence'
    >
      <Avatars />
    </Example>
    <Example
      title='Avatar groups'
      description='Each tucked under the one before, the rest counted'
    >
      <AvatarGroups />
    </Example>
  </GalleryPage>
);
PeoplePage.displayName = 'PeoplePage';

export default PeoplePage;
