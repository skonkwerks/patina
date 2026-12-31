import { Avatar, AvatarGroup } from '@skonkwerks/patina';

const people = [
  'Ana Silva',
  'Ben Okafor',
  'Chen Wei',
  'Dana Roth',
  'Eli Moreau',
].map((name) => ({ id: name, name }));

const Members = () => (
  <AvatarGroup aria-label='Project members' items={people} maxVisible={3}>
    {({ name }) => <Avatar name={name} />}
  </AvatarGroup>
);
Members.displayName = 'Members';

export default Members;
