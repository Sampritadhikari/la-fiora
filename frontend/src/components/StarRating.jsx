import { Star } from 'lucide-react';

export function StarDisplay({ rating = 5, size = 'sm' }) {
  const dim = size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={`${dim} ${
            star <= Math.round(rating)
              ? 'fill-gold text-gold'
              : 'fill-transparent text-gold/35'
          }`}
        />
      ))}
    </div>
  );
}

export function StarRatingInput({ value, onChange }) {
  return (
    <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
            onClick={() => onChange(star)}
            className="p-1.5 rounded-sm hover:bg-beige/60 transition-colors"
          >
            <Star
              aria-hidden="true"
              className={`w-6 h-6 transition-colors ${
                active ? 'fill-gold text-gold' : 'fill-transparent text-coffee/40'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
