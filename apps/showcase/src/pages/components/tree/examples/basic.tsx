import { Tree, TreeItem } from '@skonkwerks/patina';

const FileTree = () => (
  <Tree
    aria-label='Files'
    className='w-72'
    selectionMode='single'
    defaultExpandedKeys={['photos']}
  >
    <TreeItem id='photos' title='Photos'>
      <TreeItem id='harbor' title='Harbor.jpg' />
      <TreeItem id='dunes' title='Dunes.jpg' />
    </TreeItem>
    <TreeItem id='invoices' title='Invoices'>
      <TreeItem id='june' title='June.pdf' />
    </TreeItem>
  </Tree>
);
FileTree.displayName = 'FileTree';

export default FileTree;
