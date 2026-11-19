import { IconFileText, IconPhoto, IconTable } from '@tabler/icons-react';

import { Chip, GridList, GridListRow, RowTile } from '@skonkwerks/patina';

import PreviewCard from './previewcard.js';

const mark = 'size-6';

/** A few rows in the layout every list shares. */
const C = () => (
  <PreviewCard
    title='Lists'
    href='/components/collections'
    linkLabel='Every collection'
  >
    <GridList aria-label='Recent files' emptyState={{ title: 'No files' }}>
      <GridListRow
        id='brief'
        title='Launch brief.pdf'
        media={
          <RowTile kind='mark'>
            <IconFileText aria-hidden className={mark} />
          </RowTile>
        }
        badges={<Chip>Draft</Chip>}
        metadata={[
          { id: 'kind', value: 'PDF' },
          { id: 'size', value: '1.2 MB' },
        ]}
      />
      <GridListRow
        id='budget'
        title='Budget 2027.xlsx'
        media={
          <RowTile kind='mark'>
            <IconTable aria-hidden className={mark} />
          </RowTile>
        }
        metadata={[
          { id: 'kind', value: 'Spreadsheet' },
          { id: 'size', value: '86 KB' },
        ]}
      />
      <GridListRow
        id='logo'
        title='Logo.svg'
        media={
          <RowTile kind='mark'>
            <IconPhoto aria-hidden className={mark} />
          </RowTile>
        }
        metadata={[
          { id: 'kind', value: 'Image' },
          { id: 'size', value: '14 KB' },
        ]}
      />
    </GridList>
  </PreviewCard>
);
C.displayName = 'PreviewList';

export default C;
