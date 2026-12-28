import { Avatar, AvatarGroup } from '@skonkwerks/patina';

const members = [
  { id: 'ana', name: 'Ana Silva', picture: '/media/people/ana.svg' },
  { id: 'ben', name: 'Ben Okafor', picture: '/media/people/ben.svg' },
  { id: 'chen', name: 'Chen Wei', picture: undefined },
  { id: 'dana', name: 'Dana Reyes', picture: '/media/people/dana.svg' },
  { id: 'eli', name: 'Eli Novak', picture: undefined },
  { id: 'fay', name: 'Fay Lund', picture: undefined },
  { id: 'gus', name: 'Gus Moreau', picture: undefined },
];

const teams = [
  { id: 'design', name: 'Design', picture: '/media/people/design.svg' },
  { id: 'platform', name: 'Platform', picture: undefined },
  {
    id: 'operations',
    name: 'Operations',
    picture: '/media/people/operations.svg',
  },
];

/**
 * Avatar groups: members tucked under each other, four shown and the rest counted, then teams as
 * rounded squares.
 */
const C = () => (
  <div className='flex flex-col gap-6'>
    <AvatarGroup aria-label='Project members' items={members} maxVisible={4}>
      {(member) => <Avatar name={member.name} src={member.picture} />}
    </AvatarGroup>
    <AvatarGroup aria-label='Teams' items={teams} size='lg' radius='md'>
      {(team) => <Avatar name={team.name} src={team.picture} />}
    </AvatarGroup>
  </div>
);
C.displayName = 'AvatarGroups';

export default C;
