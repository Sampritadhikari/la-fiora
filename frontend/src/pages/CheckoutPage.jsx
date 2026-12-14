import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Store, Truck, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/formatters';
import LaFioraLogo from '../components/LaFioraLogo';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, syncCartWithServer, subtotal, taxRate, taxAmount, clearCart } = useCart();
  const { settings } = useSettings();
  const { showToast } = useToast();

  useEffect(() => {
    syncCartWithServer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deliverySupported = settings.deliverySupported !== false;

  const [orderType, setOrderType] = useState('Pickup');
  const [form, setForm] = useState({
    customerName: user?.name || '',
    customerEmail: user?.email || '',
    customerPhone: user?.phone || '',
    deliveryAddress: user?.address || '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name || '',
        customerEmail: prev.customerEmail || user.email || '',
        customerPhone: prev.customerPhone || user.phone || '',
        deliveryAddress: prev.deliveryAddress || user.address || '',
      }));
    }
  }, [user]);

  const feeThreshold = Number(settings.freeDeliveryThreshold ?? 1200);
  const deliveryFee =
    orderType === 'Delivery' && subtotal < feeThreshold
      ? Number(settings.deliveryFee ?? 60)
      : 0;
  const finalAmount = subtotal + taxAmount + deliveryFee;
  const paymentMethod =
    orderType === 'Delivery' ? 'Cash on Delivery' : 'Cash on Pickup';

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        orderType,
        paymentMethod,
        items: items.map((item) => ({
          productId: item._id,
          quantity: item.quantity,
        })),
      };

      const { data } = await api.post('/orders', payload);
      setPlacedOrder(data.order);
      clearCart();
      showToast(`Order ${data.order.orderNumber} placed successfully!`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not place order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="bg-cream py-16 sm:py-24 px-4">
        <div className="max-w-2xl mx-auto bg-white border border-gold/30 rounded-sm p-8 sm:p-10 shadow-editorial space-y-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-gold/25">
            <LaFioraLogo variant="dark" size="sm" showTagline customLogoUrl={settings.logoUrl} cafeName={settings.cafeName} />
            <span className="text-xs uppercase tracking-[0.2em] text-coffee font-semibold">Official Receipt</span>
          </div>
          <div className="flex items-start gap-4 p-5 bg-emerald-50 border border-emerald-200 rounded-sm">
            <CheckCircle2 className="w-7 h-7 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-emerald-800 font-semibold">
                Order Confirmed
              </span>
              <h1 className="font-serif text-3xl font-semibold text-espresso mt-1">
                Thank You, {placedOrder.customerName}
              </h1>
              <p className="text-sm text-espresso/80 mt-1">
                Our baristas and kitchen have received your order.
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 bg-cream/60 border border-gold/25 rounded-sm text-sm">
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-coffee">Order Number</dt>
              <dd className="font-serif text-2xl font-semibold text-espresso">
                {placedOrder.orderNumber}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-coffee">Payment</dt>
              <dd className="font-medium text-espresso mt-1">{placedOrder.paymentMethod}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-coffee">Order Type</dt>
              <dd className="font-medium text-espresso mt-1">{placedOrder.orderType}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.16em] text-coffee">Final Total</dt>
              <dd className="font-serif text-2xl font-semibold text-espresso">
                {formatINR(placedOrder.totalAmount)}
              </dd>
            </div>
          </dl>

          <div>
            <h2 className="font-serif text-xl font-semibold text-espresso mb-2">
              Items Ordered
            </h2>
            <ul className="divide-y divide-gold/20 border-y border-gold/20 text-sm">
              {placedOrder.items.map((item, idx) => (
                <li key={idx} className="py-2.5 flex justify-between">
                  <span>
                    {item.quantity} × {item.name}
                  </span>
                  <span className="font-medium">{formatINR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/menu"
              className="px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.18em] rounded-sm hover:bg-coffee transition-colors"
            >
              Return to Menu
            </Link>
            {user && (
              <Link
                to="/account"
                className="px-6 py-3 border border-espresso text-espresso text-xs uppercase tracking-[0.18em] rounded-sm hover:bg-beige/60 transition-colors"
              >
                Track in My Account
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-cream py-24 px-4 text-center space-y-4">
        <h1 className="font-serif text-4xl font-semibold text-espresso">
          Your Cart Is Empty
        </h1>
        <p className="text-sm text-espresso/75">
          Add coffee or pastries from our menu before proceeding to checkout.
        </p>
        <Link
          to="/menu"
          className="inline-block px-7 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em] rounded-sm"
        >
          Explore Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-cream pb-24">
      <section className="bg-espresso text-cream py-14 border-b border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-gold hover:text-cream mb-3"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Cart</span>
          </Link>
          <h1 className="lf-hero-title font-serif font-semibold">Checkout</h1>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handlePlaceOrder}
          className="lg:col-span-7 bg-white border border-gold/30 rounded-sm p-6 sm:p-8 shadow-editorial space-y-6"
        >
          <fieldset>
            <legend className="font-serif text-2xl font-semibold text-espresso mb-3">
              Fulfillment & Payment Method
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label
                className={`flex items-start gap-3 p-4 border rounded-sm cursor-pointer transition-colors ${
                  orderType === 'Pickup'
                    ? 'border-espresso bg-beige/40'
                    : 'border-espresso/20 hover:border-gold'
                }`}
              >
                <input
                  type="radio"
                  name="orderType"
                  value="Pickup"
                  checked={orderType === 'Pickup'}
                  onChange={() => setOrderType('Pickup')}
                  className="mt-1 accent-[#30211B]"
                />
                <div>
                  <span className="flex items-center gap-1.5 font-semibold text-sm text-espresso">
                    <Store className="w-4 h-4 text-coffee" aria-hidden="true" />
                    Salon Pickup
                  </span>
                  <span className="block text-xs text-coffee mt-0.5">
                    Pay via Cash on Pickup · No fee
                  </span>
                </div>
              </label>

              {deliverySupported && (
                <label
                  className={`flex items-start gap-3 p-4 border rounded-sm cursor-pointer transition-colors ${
                    orderType === 'Delivery'
                      ? 'border-espresso bg-beige/40'
                      : 'border-espresso/20 hover:border-gold'
                  }`}
                >
                  <input
                    type="radio"
                    name="orderType"
                    value="Delivery"
                    checked={orderType === 'Delivery'}
                    onChange={() => setOrderType('Delivery')}
                    className="mt-1 accent-[#30211B]"
                  />
                  <div>
                    <span className="flex items-center gap-1.5 font-semibold text-sm text-espresso">
                      <Truck className="w-4 h-4 text-coffee" aria-hidden="true" />
                      Courier Delivery
                    </span>
                    <span className="block text-xs text-coffee mt-0.5">
                      Pay via Cash on Delivery · Free over {formatINR(feeThreshold)}
                    </span>
                  </div>
                </label>
              )}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="chk-name"
                className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
              >
                Full Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="chk-name"
                type="text"
                required
                autoComplete="name"
                value={form.customerName}
                onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
                className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
              />
            </div>

            <div>
              <label
                htmlFor="chk-email"
                className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
              >
                Email Address <span aria-hidden="true">*</span>
              </label>
              <input
                id="chk-email"
                type="email"
                required
                autoComplete="email"
                value={form.customerEmail}
                onChange={(e) => setForm((p) => ({ ...p, customerEmail: e.target.value }))}
                className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
              />
            </div>

            <div>
              <label
                htmlFor="chk-phone"
                className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
              >
                Phone Number <span aria-hidden="true">*</span>
              </label>
              <input
                id="chk-phone"
                type="tel"
                required
                autoComplete="tel"
                value={form.customerPhone}
                onChange={(e) => setForm((p) => ({ ...p, customerPhone: e.target.value }))}
                className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
              />
            </div>

            {orderType === 'Delivery' && (
              <div className="sm:col-span-2">
                <label
                  htmlFor="chk-address"
                  className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                >
                  Delivery Address <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="chk-address"
                  rows={3}
                  required
                  autoComplete="street-address"
                  value={form.deliveryAddress}
                  onChange={(e) => setForm((p) => ({ ...p, deliveryAddress: e.target.value }))}
                  placeholder="Apartment, street name, landmark, postal code"
                  className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm"
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label
                htmlFor="chk-notes"
                className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
              >
                Kitchen or Barista Notes (Optional)
              </label>
              <input
                id="chk-notes"
                type="text"
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="Extra hot, oat milk preference, cutlery request…"
                className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold rounded-sm hover:bg-coffee transition-colors min-h-[50px] disabled:opacity-60"
          >
            {submitting
              ? 'Placing Order…'
              : `Place Order (${formatINR(finalAmount)} · ${paymentMethod})`}
          </button>
        </form>

        <aside className="lg:col-span-5 bg-white border border-gold/30 rounded-sm p-6 sm:p-7 shadow-card space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-espresso border-b border-gold/25 pb-3">
            Your Selection
          </h2>

          <ul className="divide-y divide-gold/20 max-h-80 overflow-y-auto pr-1 text-sm">
            {items.map((item) => (
              <li key={item._id} className="py-3 flex justify-between gap-3">
                <div>
                  <p className="font-medium text-espresso">
                    {item.quantity} × {item.name}
                  </p>
                  <p className="text-xs text-coffee">{formatINR(item.price)} each</p>
                </div>
                <span className="font-medium text-espresso shrink-0">
                  {formatINR(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="space-y-2.5 pt-3 border-t border-gold/25 text-sm">
            <div className="flex justify-between">
              <dt className="text-espresso/75">Subtotal</dt>
              <dd className="font-medium">{formatINR(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-espresso/75">GST ({taxRate}%)</dt>
              <dd className="font-medium">{formatINR(taxAmount)}</dd>
            </div>
            {orderType === 'Delivery' && (
              <div className="flex justify-between">
                <dt className="text-espresso/75">Delivery Fee</dt>
                <dd className="font-medium">
                  {deliveryFee === 0 ? 'Complimentary' : formatINR(deliveryFee)}
                </dd>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-3 border-t border-gold/25">
              <dt className="font-serif text-xl font-semibold text-espresso">Final Amount</dt>
              <dd className="font-serif text-3xl font-semibold text-espresso">
                {formatINR(finalAmount)}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
