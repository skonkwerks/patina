import { Button, EmptyState } from '@skonkwerks/patina';

const NoProjects = () => (
  <EmptyState
    title='No projects'
    description='Projects that you create are listed here.'
    actions={
      <Button variant='solid' tone='primary'>
        Create a project
      </Button>
    }
  />
);
NoProjects.displayName = 'NoProjects';

export default NoProjects;
