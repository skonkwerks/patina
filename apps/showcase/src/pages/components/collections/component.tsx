import {
  Chip,
  InlineMetadata,
  PropertyList,
  Tree,
  TreeItem,
} from '@skonkwerks/patina';

import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import FilteredOrders from '../propertyfilter/examples/basic.js';
import FilesList from './fileslist.js';
import { money } from './format.js';
import MembersTable from './memberstable.js';
import OrdersTable from './orderstable.js';
import ReorderList from './reorderlist.js';
import ServerTiles from './servertiles.js';
import Uploads from './uploads.js';

const CollectionsPage = () => (
  <GalleryPage group='/components/collections'>
    <Example
      title='A table with search, sorting, pages and preferences'
      description='Orders searched, sorted and paged in the browser'
      hint='Type a customer to search, press a heading to sort, and open the gear for the preferences.'
      docs='usecollection'
    >
      <OrdersTable />
    </Example>
    <Example
      title='A table with a property filter'
      description='Orders filtered by customer, status, date and total'
      hint='Type "Total > 100" and press Enter, or choose a property from the suggestions.'
      docs='propertyfilter'
    >
      <FilteredOrders />
    </Example>
    <Example
      title='Selection'
      description='Team members chosen with checkboxes'
      hint="Press a row or its checkbox to choose it, or the header's checkbox to choose every row."
      docs='table'
    >
      <MembersTable />
    </Example>
    <Example
      title='Rows in a grid list'
      description='Files in the row layout every list shares'
      hint='Double-click a row, press Enter on it, or press its chevron to open it.'
      docs='gridlistrow'
    >
      <FilesList />
    </Example>
    <Example
      title='Tiles'
      description='Servers in a grid of tiles'
      hint='Press a tile to choose it, and again to let it go.'
      docs='gridlisttile'
    >
      <ServerTiles />
    </Example>
    <Example
      title='Reordering'
      description='Launch steps in the order they run'
      hint='Drag a row, or from the keyboard press Right on a row to reach its handle, then Enter to pick it up, the arrow keys to move it, and Enter to drop it.'
      docs='gridlist'
    >
      <ReorderList />
    </Example>
    <Example
      title='Empty state'
      description='A list of uploads with nothing in it yet'
      hint='Add the sample files, then empty the list again.'
    >
      <Uploads />
    </Example>
    <Example
      title='Tree'
      description='Project files nested in folders'
      hint='Use the arrow keys to open and close the folders and to move between the rows.'
      docs='tree'
    >
      <Tree
        aria-label='Project files'
        defaultExpandedKeys={['documents']}
        className='w-72'
      >
        <TreeItem id='documents' title='Documents'>
          <TreeItem id='launch' title='Launch'>
            <TreeItem id='brief' title='Launch brief' />
            <TreeItem id='budget' title='Budget 2027' />
          </TreeItem>
          <TreeItem id='notes' title='Meeting notes' />
        </TreeItem>
        <TreeItem id='images' title='Images'>
          <TreeItem id='logo' title='Logo' />
          <TreeItem id='banner' title='Banner' />
        </TreeItem>
        <TreeItem id='readme' title='Read me' />
      </Tree>
    </Example>
    <Example
      title='Property list and inline metadata'
      description="An order's values, and a line of values under a name"
      docs='propertylist'
    >
      <PropertyList
        className='w-full max-w-md'
        emptyValue='None'
        items={[
          { id: 'customer', label: 'Customer', value: 'Northwind Traders' },
          {
            id: 'status',
            label: 'Status',
            value: <Chip tone='success'>Delivered</Chip>,
          },
          { id: 'placed', label: 'Placed', value: 'Oct 1, 2026' },
          { id: 'total', label: 'Total', value: money.format(120) },
          { id: 'note', label: 'Delivery note', value: '' },
        ]}
      />
      <div className='flex min-w-0 flex-col gap-0.5'>
        <span className='text-sm font-medium'>Quarterly report</span>
        <InlineMetadata
          items={[
            { id: 'owner', value: 'Dana Reyes' },
            { id: 'updated', value: 'Updated 2 hours ago' },
            { id: 'size', value: '14 files' },
          ]}
        />
      </div>
    </Example>
  </GalleryPage>
);
CollectionsPage.displayName = 'CollectionsPage';

export default CollectionsPage;
