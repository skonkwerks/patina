import { PieChart } from '@skonkwerks/patina';

const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const SalesByDepartment = () => (
  <PieChart
    aria-label='Sales by department'
    series={{
      type: 'pie',
      name: 'Sales',
      data: [
        { id: 'garden', name: 'Garden', y: 48_200 },
        { id: 'kitchen', name: 'Kitchen', y: 31_900 },
        { id: 'lighting', name: 'Lighting', y: 19_400 },
      ],
    }}
    formatValue={(value) => dollars.format(value)}
    segmentDescription={({ segmentValue, totalValue }) =>
      `${dollars.format(segmentValue)} of ${dollars.format(totalValue)}`
    }
    emptyState='No sales this month'
  />
);
SalesByDepartment.displayName = 'SalesByDepartment';

export default SalesByDepartment;
