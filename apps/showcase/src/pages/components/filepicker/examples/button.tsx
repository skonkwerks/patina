import { useState } from 'react';

import { FilePickerButton } from '@skonkwerks/patina';

const InvoicePicker = () => {
  const [names, setNames] = useState<string[]>([]);
  const receive = (files: File[]) => setNames(files.map((file) => file.name));
  return (
    <div className='flex flex-col items-start gap-3'>
      <FilePickerButton
        label='Select an invoice'
        acceptedFileTypes={['application/pdf']}
        allowsMultiple={false}
        onFiles={receive}
      />
      <p role='status' className='text-sm'>
        {names.length === 0 ? 'No file selected' : names.join(', ')}
      </p>
    </div>
  );
};
InvoicePicker.displayName = 'InvoicePicker';

export default InvoicePicker;
