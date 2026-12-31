import { StarRating } from '@skonkwerks/patina';

const ratingText = (value: number) => {
  if (value === 0) {
    return 'No rating';
  }
  return value === 1 ? '1 star' : `${String(value)} stars`;
};

const AverageRating = () => (
  <StarRating isReadOnly size='sm' value={4} valueText={ratingText} />
);
AverageRating.displayName = 'AverageRating';

export default AverageRating;
