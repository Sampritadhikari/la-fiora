import { Plus, Eye, Sparkles } from 'lucide-react';
import DietaryBadge from './DietaryBadge';
import { formatINR } from '../utils/formatters';
import { resolveMediaUrl } from '../services/api';

export default function ProductCard({ product, onAddToCart, onInspect }) {
  const unavailable = !product.isAvailable;

  return (
    <article className="group bg-white border border-gold/25 rounded-sm overflow-hidden flex flex-col shadow-card hover:shadow-editorial transition-shadow duration-300">
      <div className="relative aspect-[4/3] overflow-hidden bg-beige/40">
        <img
          src={resolveMediaUrl(product.image)}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover lf-card-image"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.isFeatured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-espresso/90 text-gold text-[10px] uppercase tracking-[0.16em] font-medium rounded-sm">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              Signature
            </span>
          )}
          {product.isBestSeller && (
            <span className="px-2.5 py-1 bg-gold/95 text-espresso text-[10px] uppercase tracking-[0.16em] font-semibold rounded-sm">
              Best Seller
            </span>
          )}
        </div>

        {unavailable && (
          <div className="absolute inset-0 bg-espresso/60 backdrop-blur-[1px] flex items-center justify-center">
            <span className="px-4 py-1.5 bg-cream text-espresso text-xs uppercase tracking-[0.2em] font-medium rounded-sm">
              Currently Unavailable
            </span>
          </div>
        )}

        {onInspect && (
          <button
            type="button"
            onClick={() => onInspect(product)}
            aria-label={`View details for ${product.name}`}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-cream/95 text-espresso text-xs font-medium rounded-sm shadow-sm opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity hover:bg-gold"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Details</span>
          </button>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-[0.18em] text-coffee font-medium">
              {product.category?.name || 'La Fiora Selection'}
            </span>
            <DietaryBadge type={product.dietaryType} />
          </div>

          <h3 className="font-serif text-xl sm:text-2xl font-semibold text-espresso leading-snug">
            {product.name}
          </h3>

          <p className="text-xs sm:text-sm text-espresso/75 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="pt-3 border-t border-gold/20 flex items-center justify-between gap-3">
          <div>
            <span className="block text-[10px] uppercase tracking-[0.18em] text-coffee">
              Price
            </span>
            <span className="font-serif text-2xl font-semibold text-espresso">
              {formatINR(product.price)}
            </span>
          </div>

          <button
            type="button"
            disabled={unavailable}
            onClick={() => onAddToCart(product)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-[0.15em] font-medium rounded-sm transition-colors min-h-[44px] ${
              unavailable
                ? 'bg-beige text-espresso/45 cursor-not-allowed'
                : 'bg-espresso text-cream hover:bg-coffee'
            }`}
          >
            <Plus className="w-4 h-4 text-gold" aria-hidden="true" />
            <span>{unavailable ? 'Sold Out' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
