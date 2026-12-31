import { useState } from 'react';

import { StarRating } from '@skonkwerks/patina';

const ratingText = (value: number) => {
  if (value === 0) {
    return 'No rating';
  }
  return value === 1 ? '1 star' : `${String(value)} stars`;
};

const ProductRating = () => {
  const [rating, setRating] = useState(3);
  return (
    <StarRating
      aria-label='Rating'
      value={rating}
      onChange={setRating}
      valueText={ratingText}
    />
  );
};
ProductRating.displayName = 'ProductRating';

export default ProductRating;
