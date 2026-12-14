export default function DietaryBadge({ type = 'Veg', showLabel = true }) {
  const isVeg = type === 'Veg';
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wide"
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      <span
        aria-hidden="true"
        className={`w-3.5 h-3.5 rounded-[2px] border flex items-center justify-center shrink-0 ${
          isVeg ? 'border-emerald-700' : 'border-[#8B2622]'
        }`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            isVeg ? 'bg-emerald-700' : 'bg-[#8B2622]'
          }`}
        />
      </span>
      {showLabel && (
        <span className={isVeg ? 'text-emerald-800' : 'text-[#8B2622]'}>
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
    </span>
  );
}
