export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  dark = false,
}) {
  const alignClass =
    align === 'left'
      ? 'text-left items-start'
      : align === 'right'
      ? 'text-right items-end'
      : 'text-center items-center mx-auto';

  return (
    <div className={`flex flex-col max-w-2xl ${alignClass}`}>
      {eyebrow && (
        <span className="text-[11px] sm:text-xs uppercase tracking-[0.26em] text-gold font-medium mb-3">
          {eyebrow}
        </span>
      )}
      <h2
        className={`lf-section-title font-serif font-semibold tracking-tight ${
          dark ? 'text-cream' : 'text-espresso'
        }`}
      >
        {title}
      </h2>
      <div
        aria-hidden="true"
        className={`w-16 h-[1px] bg-gold/70 my-4 ${align === 'center' ? 'mx-auto' : ''}`}
      />
      {subtitle && (
        <p
          className={`text-sm sm:text-base leading-relaxed ${
            dark ? 'text-cream/75' : 'text-espresso/75'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
