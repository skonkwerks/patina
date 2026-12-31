import { InlineMetadata } from '@skonkwerks/patina';

const FileDetails = () => (
  <InlineMetadata
    items={[
      { id: 'type', value: 'PDF' },
      { id: 'size', value: '2.4 MB' },
      { id: 'date', value: 'March 4, 2026' },
    ]}
  />
);
FileDetails.displayName = 'FileDetails';

export default FileDetails;
