import {
  IconAlignCenter,
  IconAlignLeft,
  IconAlignRight,
  IconBold,
  IconDownload,
  IconItalic,
  IconPencil,
  IconPin,
  IconStar,
  IconTrash,
  IconUnderline,
  IconX,
} from '@tabler/icons-react';

import {
  Button,
  IconButton,
  IconToggle,
  Link,
  LinkButton,
  Separator,
  Toggle,
  ToggleGroup,
  Toolbar,
  ToolbarGroup,
} from '@skonkwerks/patina';

import OrderNumber from '../copybutton/examples/basic.js';
import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import ChooseFiles from './choosefiles.js';
import CountedRun from './countedrun.js';
import Menus from './menus.js';

const variants = ['solid', 'outline', 'ghost', 'link'] as const;
const tones = ['neutral', 'primary', 'destructive'] as const;
const icon = 'size-4';

const ActionsPage = () => (
  <GalleryPage group='/components/actions'>
    <Example
      title='Button looks'
      description='Each variant in each tone'
      hint='Every button-like component takes the same variant and tone.'
      docs='button'
    >
      <div className='grid grid-cols-[auto_repeat(3,auto)] items-center gap-x-4 gap-y-3'>
        {variants.map((variant) => (
          <div key={variant} className='contents'>
            <span className='text-surface-foreground-muted text-sm'>
              {variant}
            </span>
            {tones.map((tone) => (
              <Button key={tone} variant={variant} tone={tone}>
                {tone === 'destructive' ? 'Delete' : 'Save'}
              </Button>
            ))}
          </div>
        ))}
      </div>
    </Example>
    <Example
      title='Sizes and shapes'
      description='The three sizes, and round corners'
      hint='One compact scale: 28, 32 and 36 pixels tall.'
    >
      <div className='flex flex-wrap items-center gap-3'>
        <Button size='sm'>Small</Button>
        <Button size='md'>Medium</Button>
        <Button size='lg'>Large</Button>
        <Button radius='full' variant='solid' tone='primary'>
          Rounded
        </Button>
        <IconButton aria-label='Close' radius='full'>
          <IconX aria-hidden className={icon} />
        </IconButton>
      </div>
    </Example>
    <Example
      title='States'
      description='A disabled reason, a pending save, and a plain disabled button'
      hint="Hover or focus Create project to see why it can't be pressed."
    >
      <Button
        variant='solid'
        tone='primary'
        disabledReason='Set the project name first'
      >
        Create project
      </Button>
      <Button variant='solid' tone='primary' isPending>
        Save
      </Button>
      <Button isDisabled>Disabled</Button>
    </Example>
    <Example
      title='Icon buttons and link buttons'
      description='Icon-only buttons, and buttons that go to a page'
      hint='An icon button always has a name, shown as its tooltip.'
      docs='iconbutton'
    >
      <IconButton aria-label='Edit'>
        <IconPencil aria-hidden className={icon} />
      </IconButton>
      <IconButton aria-label='Download' variant='outline'>
        <IconDownload aria-hidden className={icon} />
      </IconButton>
      <IconButton aria-label='Delete' tone='destructive'>
        <IconTrash aria-hidden className={icon} />
      </IconButton>
      <LinkButton href='/tracker' variant='solid' tone='primary'>
        Open the sample app
      </LinkButton>
      <LinkButton href='/components'>Every component</LinkButton>
    </Example>
    <Example
      title='Toggles'
      description='Toggles, and groups of one choice or several'
      docs='toggle'
    >
      <Toggle defaultSelected>
        <IconPin aria-hidden className={icon} />
        Pinned
      </Toggle>
      <IconToggle aria-label='Starred' variant='outline'>
        {() => <IconStar aria-hidden className={icon} />}
      </IconToggle>
      <ToggleGroup aria-label='View' defaultSelectedKeys={['list']}>
        <Toggle id='list'>List</Toggle>
        <Toggle id='grid'>Grid</Toggle>
        <Toggle id='board'>Board</Toggle>
      </ToggleGroup>
      <ToggleGroup
        aria-label='Text style'
        selectionMode='multiple'
        defaultSelectedKeys={['bold']}
      >
        <Toggle id='bold'>Bold</Toggle>
        <Toggle id='italic'>Italic</Toggle>
        <Toggle id='underline'>Underline</Toggle>
      </ToggleGroup>
    </Example>
    <Example
      title='Split button'
      description='A run that a menu sets the count of'
      hint='Choose a count in the menu, then press Run.'
      docs='splitbutton'
    >
      <CountedRun />
    </Example>
    <Example
      title='Menus'
      description="A menu opened from a button, and a row's menu"
      docs='actionmenu'
    >
      <Menus />
    </Example>
    <Example
      title='Toolbar'
      description='Text formatting controls in groups'
      hint='The toolbar is one Tab stop: the arrow keys move between its controls.'
      docs='toolbar'
    >
      <Toolbar aria-label='Text formatting'>
        <ToolbarGroup aria-label='Style'>
          <IconToggle variant='outline' aria-label='Bold'>
            {() => <IconBold aria-hidden className={icon} />}
          </IconToggle>
          <IconToggle variant='outline' aria-label='Italic'>
            {() => <IconItalic aria-hidden className={icon} />}
          </IconToggle>
          <IconToggle variant='outline' aria-label='Underline'>
            {() => <IconUnderline aria-hidden className={icon} />}
          </IconToggle>
        </ToolbarGroup>
        <Separator />
        <ToggleGroup aria-label='Alignment' defaultSelectedKeys={['left']}>
          <IconToggle id='left' aria-label='Align left'>
            {() => <IconAlignLeft aria-hidden className={icon} />}
          </IconToggle>
          <IconToggle id='center' aria-label='Align center'>
            {() => <IconAlignCenter aria-hidden className={icon} />}
          </IconToggle>
          <IconToggle id='right' aria-label='Align right'>
            {() => <IconAlignRight aria-hidden className={icon} />}
          </IconToggle>
        </ToggleGroup>
        <Separator />
        <ToolbarGroup aria-label='Clipboard'>
          <Button>Copy</Button>
          <Button disabledReason='Copy something first'>Paste</Button>
        </ToolbarGroup>
      </Toolbar>
    </Example>
    <Example
      title='Links and files'
      description='A link in text, and a file picker'
      docs='filepicker'
    >
      <p className='text-sm'>
        Read the <Link href='/components/forms'>forms examples</Link> next.
      </p>
      <ChooseFiles />
    </Example>
    <Example
      title='Copy button'
      description='An order number with a button that copies it'
      docs='copybutton'
    >
      <OrderNumber />
    </Example>
  </GalleryPage>
);
ActionsPage.displayName = 'ActionsPage';

export default ActionsPage;
