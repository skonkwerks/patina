import {
  ActionMenu,
  Card,
  Chip,
  MenuItem,
  showToast,
} from '@skonkwerks/patina';

const ProjectCard = () => (
  <Card
    title='Harbor'
    description='Photos for the spring catalog.'
    badges={<Chip tone='success'>Published</Chip>}
    media={
      <img
        src='/media/harbor.svg'
        alt='Boats in a harbor'
        className='h-40 w-full object-cover'
      />
    }
    actions={
      <ActionMenu
        aria-label='Actions for Harbor'
        onAction={(key) =>
          showToast({
            title: key === 'rename' ? 'Rename Harbor' : 'Archive Harbor',
          })
        }
      >
        <MenuItem id='rename'>Rename</MenuItem>
        <MenuItem id='archive'>Archive</MenuItem>
      </ActionMenu>
    }
    className='w-80'
  />
);
ProjectCard.displayName = 'ProjectCard';

export default ProjectCard;
