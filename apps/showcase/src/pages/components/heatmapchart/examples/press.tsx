import { useState } from 'react';

import { HeatmapChart, type HeatmapChartCell } from '@skonkwerks/patina';

const SERIES = {
  name: 'Invoices',
  data: [
    { x: 'Open', y: 'Contoso', value: 4 },
    { x: 'Overdue', y: 'Contoso', value: 1 },
    { x: 'Paid', y: 'Contoso', value: 32 },
    { x: 'Open', y: 'Fabrikam', value: 9 },
    { x: 'Overdue', y: 'Fabrikam', value: 6 },
    { x: 'Paid', y: 'Fabrikam', value: 18 },
  ],
};

const InvoicesByStatus = () => {
  const [cell, setCell] = useState<HeatmapChartCell>();
  return (
    <div className='flex flex-col gap-3'>
      <HeatmapChart
        hasCellValues
        aria-label='Invoices by customer and status'
        series={SERIES}
        onCellPress={setCell}
        emptyState='No invoices'
      />
      <p aria-live='polite' className='text-sm'>
        {cell === undefined
          ? 'Press a cell to list its invoices.'
          : `${cell.y}, ${cell.x}: ${String(cell.value ?? 0)} invoices`}
      </p>
    </div>
  );
};
InvoicesByStatus.displayName = 'InvoicesByStatus';

export default InvoicesByStatus;
