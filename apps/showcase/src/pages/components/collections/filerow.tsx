import {
  IconFileSpreadsheet,
  IconFileText,
  IconFileTypePdf,
  IconPhoto,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';

import {
  ActionMenu,
  Chip,
  GridListRow,
  MenuItem,
  MenuSeparator,
  RowTile,
} from '@skonkwerks/patina';

import type { FileKind, ProjectFile } from './data.js';

const fileIcons: Record<FileKind, ReactNode> = {
  PDF: <IconFileTypePdf aria-hidden className='h-full w-full' />,
  Spreadsheet: <IconFileSpreadsheet aria-hidden className='h-full w-full' />,
  Image: <IconPhoto aria-hidden className='h-full w-full' />,
  Document: <IconFileText aria-hidden className='h-full w-full' />,
};

/**
 * One file's row: its mark, its name and draft chip, its kind and date, its size and its actions.
 * `onDone` is told what the row's actions did, in words.
 */
const C = ({
  file,
  onDone,
}: {
  file: ProjectFile;
  onDone: (what: string) => void;
}) => (
  <GridListRow
    id={file.id}
    title={file.name}
    media={<RowTile kind='mark'>{fileIcons[file.kind]}</RowTile>}
    badges={file.isDraft ? <Chip>Draft</Chip> : undefined}
    metadata={[
      { id: 'kind', value: file.kind },
      { id: 'modified', value: `Modified ${file.modified}` },
    ]}
    endContent={file.size}
    openAction={{
      label: `Open ${file.name}`,
      onPress: () => onDone(`Opened ${file.name}`),
    }}
    actions={
      <ActionMenu
        aria-label={`Actions for ${file.name}`}
        onAction={(key) => onDone(`${String(key)}: ${file.name}`)}
      >
        <MenuItem id='Rename'>Rename</MenuItem>
        <MenuItem id='Download'>Download</MenuItem>
        <MenuSeparator />
        <MenuItem id='Delete' isDestructive>
          Delete
        </MenuItem>
      </ActionMenu>
    }
  />
);
C.displayName = 'FileRow';

export default C;
