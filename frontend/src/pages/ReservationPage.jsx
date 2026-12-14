import { useState, useEffect, useCallback } from 'react';
import { Calendar, Clock, Users, CheckCircle2, Search, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import LaFioraLogo from '../components/LaFioraLogo';
import { getTodayISODate, formatDate } from '../utils/formatters';

export default function ReservationPage() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();

  const defaultSlots = (settings.reservationSlots || []).map((t) => ({
    time: t,
    remaining: settings.maxBookingsPerSlot || 8,
    isFull: false,
  }));

  const [availability, setAvailability] = useState({
    slots: defaultSlots,
    seatingOptions: settings.seatingOptions || [
      'No Preference',
      'Indoor Salon',
      'Garden Courtyard',
      'Espresso Bar',
    ],
  });

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    date: getTodayISODate(),
    time: '19:00',
    guests: '2',
    seatingPreference: 'No Preference',
    specialRequests: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const [lookupCode, setLookupCode] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [cancellingGuest, setCancellingGuest] = useState(false);

  const loadAvailability = useCallback(async (targetDate) => {
    try {
      const { data } = await api.get('/reservations/availability', {
        params: { date: targetDate },
      });
      if (data?.slots) {
        setAvailability(data);
        setForm((prev) => {
          const currentSlot = data.slots.find((s) => s.time === prev.time);
          if (!currentSlot || currentSlot.isFull) {
            const firstAvailable = data.slots.find((s) => !s.isFull);
            return firstAvailable ? { ...prev, time: firstAvailable.time } : prev;
          }
          return prev;
        });
      }
    } catch {
      // Keep fallback slots gracefully
    }
  }, []);

  useEffect(() => {
    loadAvailability(form.date);
  }, [form.date, loadAvailability]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (form.fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(form.phone.trim())) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/reservations', {
        ...form,
        guests: Number(form.guests),
      });
      setConfirmedBooking(data.reservation);
      await loadAvailability(form.date);
      showToast(`Table request received: ${data.reservation.bookingCode}`);
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Unable to process reservation right now.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    setLookingUp(true);
    try {
      const { data } = await api.get('/reservations/lookup', {
        params: { code: lookupCode.trim(), email: lookupEmail.trim() },
      });
      setLookupResult(data);
    } catch (err) {
      setLookupError(err.response?.data?.message || 'Reservation could not be found.');
    } finally {
      setLookingUp(false);
    }
  };

  const handleGuestCancel = async () => {
    if (!lookupResult) return;
    setCancellingGuest(true);
    try {
      const { data } = await api.put('/reservations/guest-cancel', {
        bookingCode: lookupResult.bookingCode,
        email: lookupResult.email,
      });
      setLookupResult(data.reservation);
      await loadAvailability(data.reservation.date);
      showToast(data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel booking.', 'error');
    } finally {
      setCancellingGuest(false);
    }
  };

  return (
    <div className="bg-cream pb-24">
      <section className="bg-espresso text-cream py-16 sm:py-20 border-b border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs uppercase tracking-[0.28em] text-gold font-medium">
            Hospitality & Seating
          </span>
          <h1 className="lf-hero-title font-serif font-semibold mt-3 mb-4">
            Reserve Your Table
          </h1>
          <p className="text-sm sm:text-base text-cream/80 max-w-2xl mx-auto">
            Live table availability across our Velvet Salon, Espresso Bar, and Garden Courtyard
            terrace.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 bg-white border border-gold/30 rounded-sm p-6 sm:p-10 shadow-editorial">
          {confirmedBooking ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-gold/25">
                <LaFioraLogo variant="dark" size="sm" showTagline customLogoUrl={settings.logoUrl} cafeName={settings.cafeName} />
                <span className="text-xs uppercase tracking-[0.2em] text-coffee font-semibold">Table Reservation</span>
              </div>
              <div className="flex items-start gap-4 p-5 bg-emerald-50 border border-emerald-200 rounded-sm">
                <CheckCircle2
                  className="w-7 h-7 text-emerald-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <span className="text-xs uppercase tracking-[0.2em] text-emerald-800 font-semibold">
                    Booking Confirmation
                  </span>
                  <h2 className="font-serif text-3xl font-semibold text-espresso mt-1">
                    We Look Forward to Welcoming You
                  </h2>
                  <p className="text-sm text-espresso/80 mt-1">
                    Your table reservation request has been recorded in our concierge ledger.
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 bg-cream/70 border border-gold/25 rounded-sm text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-coffee">
                    Reference Code
                  </dt>
                  <dd className="font-serif text-2xl font-semibold text-espresso mt-0.5">
                    {confirmedBooking.bookingCode}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-coffee">Status</dt>
                  <dd className="mt-1">
                    <StatusBadge status={confirmedBooking.status} />
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-coffee">Guest Name</dt>
                  <dd className="font-medium text-espresso mt-0.5">
                    {confirmedBooking.fullName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-coffee">Party Size</dt>
                  <dd className="font-medium text-espresso mt-0.5">
                    {confirmedBooking.guests} Guests · {confirmedBooking.seatingPreference}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-coffee">Date</dt>
                  <dd className="font-medium text-espresso mt-0.5">
                    {formatDate(confirmedBooking.date)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.16em] text-coffee">Time</dt>
                  <dd className="font-medium text-espresso mt-0.5">{confirmedBooking.time}</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="px-6 py-3 bg-espresso text-cream text-xs uppercase tracking-[0.18em] rounded-sm hover:bg-coffee transition-colors"
              >
                Make Another Reservation
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div>
                <h2 className="font-serif text-3xl font-semibold text-espresso">
                  Table Booking Details
                </h2>
                <p className="text-sm text-espresso/70 mt-1">
                  Real-time seating capacity checked automatically for your chosen date.
                </p>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-4 bg-red-50 border border-red-200 text-red-900 rounded-sm text-sm"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="res-name"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Full Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="res-name"
                    name="fullName"
                    type="text"
                    required
                    autoComplete="name"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="E.g. Ananya Deshmukh"
                    className="lf-input w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-email"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Email Address <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="res-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="guest@example.com"
                    className="lf-input w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-phone"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Phone Number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="res-phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    inputMode="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98000 00000"
                    className="lf-input w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-date"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Date <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="res-date"
                    name="date"
                    type="date"
                    required
                    min={getTodayISODate()}
                    value={form.date}
                    onChange={handleChange}
                    className="lf-input w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-time"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Time Slot (Live Availability) <span aria-hidden="true">*</span>
                  </label>
                  <select
                    id="res-time"
                    name="time"
                    required
                    value={form.time}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
                  >
                    {(availability.slots || []).map((slot) => (
                      <option
                        key={slot.time}
                        value={slot.time}
                        disabled={slot.isFull}
                      >
                        {slot.time} —{' '}
                        {slot.isFull
                          ? 'Fully Booked'
                          : `${slot.remaining} table${slot.remaining === 1 ? '' : 's'} available`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="res-guests"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Number of Guests <span aria-hidden="true">*</span>
                  </label>
                  <select
                    id="res-guests"
                    name="guests"
                    required
                    value={form.guests}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 16].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="res-seating"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Seating Preference
                  </label>
                  <select
                    id="res-seating"
                    name="seatingPreference"
                    value={form.seatingPreference}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
                  >
                    {(availability.seatingOptions || []).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="res-requests"
                    className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
                  >
                    Special Requests (Occasion, Dietary, Accessibility)
                  </label>
                  <textarea
                    id="res-requests"
                    name="specialRequests"
                    rows={3}
                    maxLength={500}
                    value={form.specialRequests}
                    onChange={handleChange}
                    placeholder="Anniversary celebration, quiet corner, nut allergy…"
                    className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-espresso text-cream text-xs uppercase tracking-[0.22em] font-semibold rounded-sm hover:bg-coffee transition-colors min-h-[50px] disabled:opacity-60"
              >
                {submitting ? 'Confirming Request…' : 'Confirm Table Request'}
              </button>
            </form>
          )}
        </div>

        {/* Sidebar: Sanctuary Info & Lookup Status */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-espresso text-cream rounded-sm p-7 border border-gold/30 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-gold">
              Salon Dining Guidelines
            </h2>
            <ul className="space-y-4 text-sm text-cream/85">
              <li className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-gold mt-1 shrink-0" aria-hidden="true" />
                <span>
                  Tables are held for 15 minutes past your reserved slot. Duplicate active bookings
                  for the same slot are automatically prevented.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-gold mt-1 shrink-0" aria-hidden="true" />
                <span>
                  {settings.weekdayHours} · {settings.weekendHours}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Users className="w-4 h-4 text-gold mt-1 shrink-0" aria-hidden="true" />
                <span>
                  Up to {availability.maxBookingsPerSlot || settings.maxBookingsPerSlot} table
                  reservations per seating window; private gatherings of 12–20 guests welcome.
                </span>
              </li>
            </ul>
          </div>

          <div className="bg-white border border-gold/30 rounded-sm p-7 shadow-card space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Manage or Check Reservation
            </h2>
            <p className="text-xs text-espresso/70">
              Enter your reference code and email to verify live status or cancel a guest booking.
            </p>

            <form onSubmit={handleLookup} className="space-y-3">
              <div>
                <label
                  htmlFor="lookup-code"
                  className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1"
                >
                  Booking Reference
                </label>
                <input
                  id="lookup-code"
                  type="text"
                  required
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  placeholder="LF-RES-880101"
                  className="w-full px-3.5 py-2.5 bg-cream/50 border border-espresso/20 rounded-sm text-sm min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="lookup-email"
                  className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1"
                >
                  Booking Email
                </label>
                <input
                  id="lookup-email"
                  type="email"
                  required
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="w-full px-3.5 py-2.5 bg-cream/50 border border-espresso/20 rounded-sm text-sm min-h-[44px]"
                />
              </div>

              <button
                type="submit"
                disabled={lookingUp}
                className="w-full inline-flex items-center justify-center gap-2 py-3 border border-espresso text-espresso text-xs uppercase tracking-[0.18em] font-medium rounded-sm hover:bg-espresso hover:text-cream transition-colors min-h-[44px]"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>{lookingUp ? 'Checking…' : 'Check Status'}</span>
              </button>
            </form>

            {lookupError && (
              <p role="alert" className="text-xs text-red-800 pt-1">
                {lookupError}
              </p>
            )}

            {lookupResult && (
              <div className="p-4 bg-cream/75 border border-gold/30 rounded-sm space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-espresso">
                    {lookupResult.bookingCode}
                  </span>
                  <StatusBadge status={lookupResult.status} />
                </div>
                <p className="text-xs text-espresso/80">
                  {lookupResult.fullName} · {lookupResult.guests} Guests ·{' '}
                  {formatDate(lookupResult.date)} at {lookupResult.time}
                </p>
                {['Pending', 'Confirmed'].includes(lookupResult.status) && (
                  <button
                    type="button"
                    disabled={cancellingGuest}
                    onClick={handleGuestCancel}
                    className="w-full py-2 border border-red-300 text-red-800 text-xs uppercase tracking-[0.14em] rounded-sm hover:bg-red-50 transition-colors"
                  >
                    {cancellingGuest ? 'Cancelling…' : 'Cancel This Reservation'}
                  </button>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
