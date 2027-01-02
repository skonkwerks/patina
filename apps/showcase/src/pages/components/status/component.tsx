import { IconCpu } from '@tabler/icons-react';

import {
  Alert,
  Button,
  Chip,
  Count,
  EmptyState,
  Gauge,
  LoadStatus,
  Meter,
  PendingStatus,
  ProgressBar,
  showToast,
  Spinner,
  SpinnerProvider,
  StateDetails,
} from '@skonkwerks/patina';

import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import LoadingArticle from '../skeleton/examples/basic.js';
import DismissableAlert from './dismissablealert.js';
import DotsGlyph from './dotsglyph.js';
import FailedRead from './failedread.js';

const StatusPage = () => (
  <GalleryPage group='/components/status'>
    <Example
      title='Alerts'
      description='The in-page notice in each tone'
      hint='Dismiss the last notice with its close control or Later, then bring it back.'
      docs='alert'
    >
      <div className='flex w-full flex-col gap-3'>
        <Alert tone='info'>The import runs overnight.</Alert>
        <Alert tone='success'>Every row was imported.</Alert>
        <Alert tone='warning' title='Two rows were skipped'>
          Their due dates are before their start dates.
        </Alert>
        <Alert tone='error'>
          The file could not be read: it is not a CSV file.
        </Alert>
        <Alert tone='neutral'>Imports are kept for 30 days.</Alert>
        <DismissableAlert />
      </div>
    </Example>
    <Example
      title='Toasts'
      description='Success and information toasts'
      hint='Each toast shows at the corner of the window for a few seconds.'
      docs='toastregion'
    >
      <Button
        onPress={() =>
          showToast({
            title: 'Project saved',
            description: 'Apollo is up to date.',
            tone: 'success',
          })
        }
      >
        Show a success
      </Button>
      <Button
        onPress={() =>
          showToast({
            title: 'Export started',
            description: 'It will be in your downloads in a minute.',
          })
        }
      >
        Show information
      </Button>
    </Example>
    <Example
      title='Chips, counts and details'
      description='States, a count, and the reasons behind states'
      hint='Press the icon beside a state to read why it is so.'
      docs='statedetails'
    >
      <div className='flex flex-col gap-3'>
        <div className='flex flex-wrap items-center gap-2'>
          <Chip>Draft</Chip>
          <Chip tone='info'>Running</Chip>
          <Chip tone='success'>Done</Chip>
          <Chip tone='warning'>Late</Chip>
          <Chip tone='error'>Failed</Chip>
        </div>
        <p className='flex items-center gap-1 text-sm font-medium'>
          Open tasks <Count text='(12)' />
        </p>
        <div className='flex flex-wrap items-center gap-4 text-sm'>
          <span className='flex items-center gap-2'>
            Upload <Chip tone='error'>Failed</Chip>
            <StateDetails aria-label='Why it failed' tone='error'>
              The upload stopped at 62%: the connection closed before the server
              answered. Try again on a steadier connection.
            </StateDetails>
          </span>
          <span className='flex items-center gap-2'>
            Preview <Chip tone='warning'>Partial</Chip>
            <StateDetails aria-label='What needs attention' tone='warning'>
              Two of the files are larger than the preview limit and show no
              thumbnail.
            </StateDetails>
          </span>
          <span className='flex items-center gap-2'>
            Export <Chip tone='info'>Waiting</Chip>
            <StateDetails aria-label='Details' tone='info'>
              Queued behind 3 other exports.
            </StateDetails>
          </span>
        </div>
      </div>
    </Example>
    <Example
      title='Empty, reading and failed'
      description='An empty list, a first read, and a failed read'
      hint='Press Retry: it shows its spinner while the read runs, and here the read fails again.'
      docs='loadstatus'
    >
      <div className='grid w-full gap-6 md:grid-cols-2'>
        <EmptyState
          title='No projects yet'
          description='Projects you create appear here.'
          actions={
            <Button variant='solid' tone='primary'>
              Create project
            </Button>
          }
        />
        <div className='flex flex-col gap-6'>
          <LoadStatus pendingText='Loading projects' failure={undefined} />
          <FailedRead />
        </div>
      </div>
    </Example>
    <Example
      title='Spinners'
      description='Spinners in three sizes, alone and beside words'
      docs='spinner'
    >
      <Spinner size='sm' />
      <Spinner size='md' />
      <Spinner size='lg' />
      <Spinner aria-label='Loading' className='size-8' />
      <PendingStatus text='Loading' />
    </Example>
    <Example
      title='A spinner of your own'
      description='Every spinner under a provider, drawn with the glyph it gives'
    >
      <SpinnerProvider renderGlyph={(props) => <DotsGlyph {...props} />}>
        <Spinner aria-label='Loading' size='lg' />
        <PendingStatus text='Saving' />
        <Button variant='solid' tone='primary' isPending>
          Save
        </Button>
      </SpinnerProvider>
    </Example>
    <Example
      title='Progress, meters and gauges'
      description='Progress bars, meters and gauges'
      docs='gauge'
    >
      <div className='grid w-full gap-6 md:grid-cols-2'>
        <div className='flex flex-col gap-4'>
          <div className='flex flex-col gap-1 text-sm'>
            <span>Uploading 4 of 10 files</span>
            <ProgressBar aria-label='Uploading' value={40} />
          </div>
          <div className='flex flex-col gap-1 text-sm'>
            <span>Preparing the export</span>
            <ProgressBar aria-label='Preparing the export' isIndeterminate />
          </div>
        </div>
        <div className='flex flex-col gap-4'>
          <Meter label='Storage' tone='info' value={62} />
          <Meter
            label='Seats'
            tone='warning'
            value={91}
            valueLabel='91%, nearly full'
          />
        </div>
        <div className='flex flex-wrap items-end gap-6'>
          <Gauge label='CPU' tone='success' value={38} />
          <Gauge
            label='Memory'
            tone='warning'
            value={84}
            valueLabel='84%, busy'
          />
          <Gauge
            label='GPU'
            tone='neutral'
            icon={<IconCpu aria-hidden className='size-4' />}
            value={12}
          />
          <Gauge label='Disk' tone='neutral' valueLabel='Not reported' />
        </div>
      </div>
    </Example>
    <Example
      title='Skeletons'
      description='The shape of content that is loading'
      docs='skeleton'
    >
      <LoadingArticle />
    </Example>
  </GalleryPage>
);
StatusPage.displayName = 'StatusPage';

export default StatusPage;
