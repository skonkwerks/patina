import { HeatmapChart, Link } from '@skonkwerks/patina';

const SERIES = {
  name: 'Photos',
  data: [
    { x: 'Spring', y: 'Harbor', value: 34 },
    { x: 'Summer', y: 'Harbor', value: 81 },
    { x: 'Autumn', y: 'Harbor', value: 27 },
    { x: 'Spring', y: 'Forest', value: 52 },
    { x: 'Summer', y: 'Forest', value: 40 },
    { x: 'Autumn', y: 'Forest', value: 96 },
  ],
};

const TOOLTIP = {
  footer: ({ x, y }: Readonly<{ x: string; y: string }>) => (
    <Link href='/components/heatmapchart'>
      Photos of {y}, {x}
    </Link>
  ),
};

const PhotosByPlace = () => (
  <HeatmapChart
    aria-label='Photos by place and season'
    series={SERIES}
    tooltip={TOOLTIP}
    emptyState='No photos'
  />
);
PhotosByPlace.displayName = 'PhotosByPlace';

export default PhotosByPlace;
