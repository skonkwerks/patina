import { StarRating } from '@skonkwerks/patina';

const ratingText = (value: number) => {
  if (value === 0) {
    return 'No rating';
  }
  return value === 1 ? '1 star' : `${String(value)} stars`;
};

const LockedRating = () => (
  <StarRating
    aria-label='Rating'
    defaultValue={2}
    valueText={ratingText}
    disabledReason='Only buyers can rate this product'
  />
);
LockedRating.displayName = 'LockedRating';

export default LockedRating;
