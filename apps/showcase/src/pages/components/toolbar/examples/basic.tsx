import { IconBold, IconItalic } from '@tabler/icons-react';

import {
  Button,
  IconToggle,
  Separator,
  Toolbar,
  ToolbarGroup,
} from '@skonkwerks/patina';

const TextToolbar = () => (
  <Toolbar aria-label='Text formatting'>
    <ToolbarGroup aria-label='Style'>
      <IconToggle aria-label='Bold'>
        {() => <IconBold aria-hidden />}
      </IconToggle>
      <IconToggle aria-label='Italic'>
        {() => <IconItalic aria-hidden />}
      </IconToggle>
    </ToolbarGroup>
    <Separator orientation='vertical' />
    <ToolbarGroup aria-label='Clipboard'>
      <Button variant='ghost'>Copy</Button>
      <Button variant='ghost'>Paste</Button>
    </ToolbarGroup>
  </Toolbar>
);
TextToolbar.displayName = 'TextToolbar';

export default TextToolbar;
