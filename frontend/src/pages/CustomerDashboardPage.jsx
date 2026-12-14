import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  ShoppingBag,
  Calendar,
  Settings,
  Save,
  RotateCcw,
  MessageSquareQuote,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import { StarDisplay } from '../components/StarRating';
import { formatINR, formatDate, formatDateTime } from '../utils/formatters';

export default function CustomerDashboardPage() {
  const { user, updateUserState } = useAuth();
  const { addManyToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    currentPassword: '',
    newPassword: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const loadAccountData = useCallback(async () => {
    setLoading(true);
    try {
      const [ordRes, resRes, revRes] = await Promise.all([
        api.get('/orders/my-orders'),
        api.get('/reservations/my-reservations'),
        api.get('/reviews/my-reviews'),
      ]);
      setOrders(ordRes.data || []);
      setReservations(resRes.data || []);
      setMyReviews(revRes.data || []);
    } catch {
      showToast('Could not load account activity.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

  useEffect(() => {
    if (user) {
      setProfileForm((prev) => ({
        ...prev,
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
      }));
    }
  }, [user]);

  const handleReorder = (order) => {
    addManyToCart(order.items);
    showToast(`Added items from ${order.orderNumber} to your bag.`);
    navigate('/cart');
  };

  const handleCancelReservation = async (id) => {
    try {
      const { data } = await api.put(`/reservations/${id}/cancel`);
      showToast(data.message);
      setReservations((prev) =>
        prev.map((r) => (r._id === id ? data.reservation : r))
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to cancel reservation.', 'error');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const payload = {
        name: profileForm.name,
        phone: profileForm.phone,
        address: profileForm.address,
      };
      if (profileForm.newPassword) {
        payload.currentPassword = profileForm.currentPassword;
        payload.newPassword = profileForm.newPassword;
      }
      const { data } = await api.put('/auth/profile', payload);
      updateUserState(data.user);
      showToast(data.message);
      setProfileForm((prev) => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
      }));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="bg-cream pb-24">
      <section className="bg-espresso text-cream py-14 border-b border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-6">
          <div>
            <span className="text-xs uppercase tracking-[0.26em] text-gold font-medium">
              Guest Dashboard
            </span>
            <h1 className="lf-hero-title font-serif font-semibold mt-1">
              Bonjour, {user?.name}
            </h1>
            <p className="text-sm text-cream/75 mt-1">{user?.email}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/menu"
              className="px-5 py-2.5 bg-gold text-espresso text-xs uppercase tracking-[0.16em] font-semibold rounded-sm hover:bg-cream transition-colors"
            >
              Order Now
            </Link>
            <Link
              to="/reservations"
              className="px-5 py-2.5 border border-gold/60 text-cream text-xs uppercase tracking-[0.16em] rounded-sm hover:bg-gold hover:text-espresso transition-colors"
            >
              Book a Table
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white border border-gold/30 p-5 rounded-sm shadow-card flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-beige/70 text-espresso flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-coffee">My Orders</p>
              <p className="font-serif text-3xl font-semibold text-espresso">{orders.length}</p>
            </div>
          </div>

          <div className="bg-white border border-gold/30 p-5 rounded-sm shadow-card flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-beige/70 text-espresso flex items-center justify-center">
              <Calendar className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-coffee">
                My Reservations
              </p>
              <p className="font-serif text-3xl font-semibold text-espresso">
                {reservations.length}
              </p>
            </div>
          </div>

          <div className="bg-white border border-gold/30 p-5 rounded-sm shadow-card flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-beige/70 text-espresso flex items-center justify-center">
              <User className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-coffee">My Reviews</p>
              <p className="font-serif text-3xl font-semibold text-espresso">
                {myReviews.length}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-gold/30 pb-3" role="tablist">
          {[
            { id: 'orders', label: 'My Orders & History', icon: ShoppingBag },
            { id: 'reservations', label: 'My Reservations', icon: Calendar },
            { id: 'reviews', label: 'My Reviews', icon: MessageSquareQuote },
            { id: 'profile', label: 'Profile & Account Info', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs uppercase tracking-[0.16em] font-medium rounded-sm border transition-colors ${
                  active
                    ? 'bg-espresso text-gold border-espresso'
                    : 'bg-white text-espresso border-gold/30 hover:bg-beige/60'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {tab === 'orders' && (
          <div className="space-y-4">
            {loading ? (
              <p className="text-sm text-coffee">Loading your orders…</p>
            ) : orders.length === 0 ? (
              <div className="bg-white border border-gold/30 rounded-sm p-10 text-center space-y-3">
                <p className="font-serif text-2xl text-espresso">No orders placed yet</p>
                <Link
                  to="/menu"
                  className="inline-block px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.18em] rounded-sm"
                >
                  Explore Menu
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <article
                  key={order._id}
                  className="bg-white border border-gold/30 rounded-sm p-6 shadow-card space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/20 pb-3">
                    <div>
                      <span className="font-serif text-2xl font-semibold text-espresso">
                        {order.orderNumber}
                      </span>
                      <span className="block text-xs text-coffee mt-0.5">
                        {formatDateTime(order.createdAt)} · {order.orderType} ({order.paymentMethod})
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <StatusBadge status={order.status} />
                      <span className="font-serif text-2xl font-semibold text-espresso">
                        {formatINR(order.totalAmount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleReorder(order)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-espresso text-espresso text-xs uppercase tracking-[0.14em] rounded-sm hover:bg-espresso hover:text-cream transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reorder</span>
                      </button>
                    </div>
                  </div>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-espresso/85">
                    {order.items.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex justify-between bg-cream/55 px-3 py-2 rounded-sm"
                      >
                        <span>
                          {item.quantity} × {item.name}
                        </span>
                        <span className="font-medium">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))
            )}
          </div>
        )}

        {tab === 'reservations' && (
          <div className="space-y-4">
            {loading ? (
              <p className="text-sm text-coffee">Loading reservations…</p>
            ) : reservations.length === 0 ? (
              <div className="bg-white border border-gold/30 rounded-sm p-10 text-center space-y-3">
                <p className="font-serif text-2xl text-espresso">No table reservations yet</p>
                <Link
                  to="/reservations"
                  className="inline-block px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.18em] rounded-sm"
                >
                  Reserve Your Table
                </Link>
              </div>
            ) : (
              reservations.map((res) => (
                <article
                  key={res._id}
                  className="bg-white border border-gold/30 rounded-sm p-6 shadow-card flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-serif text-2xl font-semibold text-espresso">
                        {res.bookingCode}
                      </span>
                      <StatusBadge status={res.status} />
                    </div>
                    <p className="text-sm text-espresso/85">
                      {formatDate(res.date)} at <strong>{res.time}</strong> · {res.guests}{' '}
                      {res.guests === 1 ? 'Guest' : 'Guests'} · {res.seatingPreference}
                    </p>
                    {res.specialRequests && (
                      <p className="text-xs text-coffee italic">
                        Note: {res.specialRequests}
                      </p>
                    )}
                  </div>

                  {['Pending', 'Confirmed'].includes(res.status) && (
                    <button
                      type="button"
                      onClick={() => handleCancelReservation(res._id)}
                      className="px-4 py-2 border border-red-300 text-red-800 text-xs uppercase tracking-[0.15em] rounded-sm hover:bg-red-50 transition-colors"
                    >
                      Cancel Booking
                    </button>
                  )}
                </article>
              ))
            )}
          </div>
        )}

        {tab === 'reviews' && (
          <div className="space-y-4">
            {loading ? (
              <p className="text-sm text-coffee">Loading your reviews…</p>
            ) : myReviews.length === 0 ? (
              <div className="bg-white border border-gold/30 rounded-sm p-10 text-center space-y-3">
                <p className="font-serif text-2xl text-espresso">
                  You haven’t shared a review yet
                </p>
                <Link
                  to="/reviews"
                  className="inline-block px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.18em] rounded-sm"
                >
                  Write a Review
                </Link>
              </div>
            ) : (
              myReviews.map((rev) => (
                <article
                  key={rev._id}
                  className="bg-white border border-gold/30 rounded-sm p-6 shadow-card space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StarDisplay rating={rev.rating} />
                    <StatusBadge status={rev.isApproved ? 'Approved' : 'Pending'} />
                  </div>
                  {rev.title && (
                    <h2 className="font-serif text-xl font-semibold text-espresso">
                      “{rev.title}”
                    </h2>
                  )}
                  <p className="text-sm text-espresso/85">{rev.comment}</p>
                  <p className="text-xs text-coffee">
                    {rev.visitType} · {formatDate(rev.createdAt)}
                  </p>
                </article>
              ))
            )}
          </div>
        )}

        {tab === 'profile' && (
          <form
            onSubmit={handleProfileSave}
            className="max-w-2xl bg-white border border-gold/30 rounded-sm p-6 sm:p-8 shadow-card space-y-5"
          >
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Account Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="prof-name"
                  className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-cream/50 border border-espresso/20 rounded-sm min-h-[46px]"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-phone"
                  className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                >
                  Phone Number
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-cream/50 border border-espresso/20 rounded-sm min-h-[46px]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="prof-address"
                className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
              >
                Saved Delivery Address
              </label>
              <textarea
                id="prof-address"
                rows={2}
                value={profileForm.address}
                onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                className="w-full px-4 py-2.5 bg-cream/50 border border-espresso/20 rounded-sm"
              />
            </div>

            <div className="pt-4 border-t border-gold/25 space-y-4">
              <h3 className="font-serif text-xl font-semibold text-espresso">
                Change Password (Optional)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="prof-curr-pass"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Current Password
                  </label>
                  <input
                    id="prof-curr-pass"
                    type="password"
                    autoComplete="current-password"
                    value={profileForm.currentPassword}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, currentPassword: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 bg-cream/50 border border-espresso/20 rounded-sm min-h-[46px]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prof-new-pass"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    New Password
                  </label>
                  <input
                    id="prof-new-pass"
                    type="password"
                    minLength={6}
                    autoComplete="new-password"
                    value={profileForm.newPassword}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, newPassword: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 bg-cream/50 border border-espresso/20 rounded-sm min-h-[46px]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.18em] font-medium rounded-sm hover:bg-coffee transition-colors min-h-[46px] disabled:opacity-60"
            >
              <Save className="w-4 h-4 text-gold" aria-hidden="true" />
              <span>{savingProfile ? 'Saving…' : 'Save Account Changes'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
