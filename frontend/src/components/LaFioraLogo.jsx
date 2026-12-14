import { resolveMediaUrl } from '../services/api';

export default function LaFioraLogo({
  variant = 'dark',
  showTagline = false,
  customLogoUrl = '',
  cafeName = 'LA FIORA',
  size = 'md',
  sealOnly = false,
}) {
  const isLightText = variant === 'light';
  const primaryColor = isLightText ? '#F5EFE6' : '#30211B';
  const subColor = isLightText ? 'rgba(245, 239, 230, 0.78)' : 'rgba(117, 83, 60, 0.92)';

  const iconSize = size === 'xl' ? 96 : size === 'lg' ? 72 : size === 'sm' ? 44 : 56;
  const wordmarkClass =
    size === 'lg' || size === 'xl'
      ? 'text-2xl sm:text-3xl tracking-[0.26em]'
      : size === 'sm'
      ? 'text-lg sm:text-xl tracking-[0.24em]'
      : 'text-xl sm:text-2xl tracking-[0.25em]';

  const logoSrc = customLogoUrl
    ? resolveMediaUrl(customLogoUrl)
    : '/images/la-fiora-logo.png';

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <img
        src={logoSrc}
        alt={`${cafeName} Maison de Café logo`}
        style={{ width: iconSize, height: iconSize }}
        className="object-cover rounded-full ring-1 ring-gold/60 shadow-sm shrink-0 bg-[#E0DDBE]"
      />

      {!sealOnly && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-serif font-semibold uppercase ${wordmarkClass}`}
            style={{ color: primaryColor }}
          >
            {cafeName}
          </span>
          {showTagline && (
            <span
              className="text-[10px] tracking-[0.2em] uppercase mt-1 font-sans"
              style={{ color: subColor }}
            >
              Maison de Café
            </span>
          )}
        </span>
      )}
    </span>
  );
}
