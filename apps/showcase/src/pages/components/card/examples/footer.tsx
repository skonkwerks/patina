import { Button, Card } from '@skonkwerks/patina';

const Plans = () => (
  <div className='grid w-full max-w-2xl gap-4 sm:grid-cols-2'>
    <Card
      title='Personal'
      description='For one person.'
      footer={<Button>Choose Personal</Button>}
    >
      10 GB of storage.
    </Card>
    <Card
      title='Team'
      description='For teams of up to 20 people.'
      footer={
        <Button variant='solid' tone='primary'>
          Choose Team
        </Button>
      }
    >
      100 GB of storage, shared projects, email support and a history of every
      change for 90 days.
    </Card>
  </div>
);
Plans.displayName = 'Plans';

export default Plans;
