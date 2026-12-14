import { useState, useEffect } from 'react';
import { Clock, Minus, Plus, ShoppingBag, Sparkles } from 'lucide-react';
import ModalDialog from './ModalDialog';
import DietaryBadge from './DietaryBadge';
import { formatINR } from '../utils/formatters';
import { resolveMediaUrl } from '../services/api';

export default function ProductDetailModal({ product, open, onClose, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?._id, open]);

  if (!product) return null;

  const unavailable = !product.isAvailable;

  const handleAdd = () => {
    onAddToCart(product, quantity);
    onClose();
  };

  return (
    <ModalDialog open={open} onClose={onClose} title={product.name} maxWidthClass="max-w-3xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div className="relative aspect-[4/3] rounded-sm overflow-hidden border border-gold/30 bg-beige/40">
          <img
            src={resolveMediaUrl(product.image)}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {product.isFeatured && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 bg-espresso/90 text-gold text-[10px] uppercase tracking-[0.16em] rounded-sm">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              Signature Selection
            </span>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs uppercase tracking-[0.2em] text-coffee font-medium">
              {product.category?.name || 'Curated Selection'}
            </span>
            <DietaryBadge type={product.dietaryType} />
          </div>

          <p className="text-sm text-espresso/85 leading-relaxed">{product.description}</p>

          {product.tastingNotes && (
            <div className="p-3.5 bg-beige/55 border border-gold/25 rounded-sm">
              <span className="block text-[10px] uppercase tracking-[0.2em] text-coffee font-semibold mb-1">
                Tasting Notes
              </span>
              <p className="text-xs sm:text-sm text-espresso italic font-serif text-base">
                {product.tastingNotes}
              </p>
            </div>
          )}

          <div className="flex items-center gap-4 text-xs text-espresso/75">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-coffee" aria-hidden="true" />
              Prepared fresh: {product.preparationTime || '10–15 mins'}
            </span>
            <span
              className={`font-medium ${
                unavailable ? 'text-red-800' : 'text-emerald-800'
              }`}
            >
              {unavailable ? 'Currently Unavailable' : 'Available Today'}
            </span>
          </div>

          <div className="pt-4 border-t border-gold/25 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-coffee">
                Price
              </span>
              <span className="font-serif text-3xl font-semibold text-espresso">
                {formatINR(product.price * quantity)}
              </span>
            </div>

            {!unavailable && (
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-espresso/25 rounded-sm bg-white">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-espresso hover:bg-beige/60 transition-colors"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="px-3 text-sm font-medium min-w-[2.25rem] text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="p-2.5 text-espresso hover:bg-beige/60 transition-colors"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.16em] font-medium rounded-sm hover:bg-coffee transition-colors min-h-[44px]"
                >
                  <ShoppingBag className="w-4 h-4 text-gold" aria-hidden="true" />
                  <span>Add to Bag</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
