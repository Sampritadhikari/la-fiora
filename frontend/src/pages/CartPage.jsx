import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { resolveMediaUrl } from '../services/api';
import { formatINR } from '../utils/formatters';
import DietaryBadge from '../components/DietaryBadge';

export default function CartPage() {
  const {
    items,
    syncCartWithServer,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    taxRate,
    taxAmount,
    pickupTotal,
    hasUnavailableItems,
  } = useCart();

  useEffect(() => {
    syncCartWithServer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-cream pb-24">
      <section className="bg-espresso text-cream py-14 sm:py-18 border-b border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs uppercase tracking-[0.26em] text-gold font-medium">
            Maison Order Bag
          </span>
          <h1 className="lf-hero-title font-serif font-semibold mt-2">
            Your Shopping Cart
          </h1>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {items.length === 0 ? (
          <div className="bg-white border border-gold/30 rounded-sm p-14 text-center space-y-5 shadow-card max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-full bg-beige/70 text-coffee flex items-center justify-center mx-auto">
              <ShoppingBag className="w-7 h-7" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-3xl font-semibold text-espresso">
              Your Bag Is Currently Empty
            </h2>
            <p className="text-sm text-espresso/75">
              Explore our signature rose lattes, stone-fired sourdough pizzas, and handmade
              patisserie tarts.
            </p>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-medium rounded-sm hover:bg-coffee transition-colors"
            >
              <span>Explore the Menu</span>
              <ArrowRight className="w-4 h-4 text-gold" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold text-espresso">
                  Selected Items ({items.length})
                </h2>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs uppercase tracking-[0.15em] text-coffee hover:text-red-800 underline"
                >
                  Clear Cart
                </button>
              </div>

              <ul className="space-y-4">
                {items.map((item) => (
                  <li
                    key={item._id}
                    className="bg-white border border-gold/25 rounded-sm p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-card"
                  >
                    <img
                      src={resolveMediaUrl(item.image)}
                      alt={item.name}
                      className="w-full sm:w-28 h-40 sm:h-24 object-cover rounded-sm border border-gold/20 shrink-0"
                    />

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <DietaryBadge type={item.dietaryType} showLabel={false} />
                        <span className="text-[11px] uppercase tracking-[0.16em] text-coffee">
                          {item.categoryName || 'Selection'}
                        </span>
                      </div>
                      <h3 className="font-serif text-xl font-semibold text-espresso">
                        {item.name}
                      </h3>
                      <p className="text-sm text-coffee font-medium">
                        {formatINR(item.price)} each
                      </p>
                    </div>

                    <div className="flex items-center justify-between w-full sm:w-auto gap-4 pt-2 sm:pt-0">
                      <div className="inline-flex items-center border border-espresso/20 rounded-sm bg-cream/40">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          className="p-2.5 text-espresso hover:bg-beige/70 transition-colors"
                        >
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span className="px-3.5 text-sm font-medium min-w-[2.5rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          className="p-2.5 text-espresso hover:bg-beige/70 transition-colors"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="text-right min-w-[5.5rem]">
                        <p className="font-serif text-xl font-semibold text-espresso">
                          {formatINR(item.price * item.quantity)}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${item.name} from bag`}
                        onClick={() => removeFromCart(item._id)}
                        className="p-2.5 text-espresso/60 hover:text-red-800 hover:bg-red-50 rounded-sm transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="lg:col-span-4 bg-white border border-gold/30 rounded-sm p-6 sm:p-7 shadow-editorial space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-espresso border-b border-gold/25 pb-3">
                Order Summary
              </h2>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-espresso/75">Subtotal</dt>
                  <dd className="font-medium text-espresso">{formatINR(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-espresso/75">GST ({taxRate}%)</dt>
                  <dd className="font-medium text-espresso">{formatINR(taxAmount)}</dd>
                </div>
                <div className="pt-3 border-t border-gold/25 flex justify-between items-baseline">
                  <dt className="font-serif text-xl font-semibold text-espresso">
                    Estimated Total (Pickup)
                  </dt>
                  <dd className="font-serif text-2xl font-semibold text-espresso">
                    {formatINR(pickupTotal)}
                  </dd>
                </div>
              </dl>

              <p className="text-xs text-coffee">
                Choose Cash on Pickup or Cash on Delivery at the next step.
              </p>

              {hasUnavailableItems && (
                <p role="alert" className="text-xs text-red-800 bg-red-50 border border-red-200 p-2.5 rounded-sm">
                  One or more items in your bag are currently unavailable. Please remove them before checkout.
                </p>
              )}

              <Link
                to="/checkout"
                className="w-full inline-flex items-center justify-center gap-2 py-4 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold rounded-sm hover:bg-coffee transition-colors min-h-[48px]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4 text-gold" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
