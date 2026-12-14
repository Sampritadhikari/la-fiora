import { useState, useEffect, useCallback } from 'react';
import { Check, X, Ban, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/formatters';

const RES_STATUSES = ['All', 'Pending', 'Confirmed', 'Completed', 'Rejected', 'Cancelled'];

export default function AdminReservationsPage() {
  const { showToast } = useToast();
  const [reservations, setReservations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadReservations = useCallback(async () => {
    try {
      const params = statusFilter !== 'All' ? { status: statusFilter } : {};
      const { data } = await api.get('/reservations', { params });
      setReservations(data || []);
    } catch {
      showToast('Failed to load reservations.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    loadReservations();
  }, [loadReservations]);

  const updateStatus = async (id, nextStatus) => {
    try {
      const { data } = await api.put(`/reservations/${id}/status`, { status: nextStatus });
      showToast(data.message);
      setReservations((prev) =>
        prev.map((r) => (r._id === id ? data.reservation : r))
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update reservation.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-espresso">
          Reservation Management
        </h1>
        <p className="text-sm text-coffee">
          Approve, reject, cancel, or complete guest table bookings.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {RES_STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] font-medium rounded-sm border transition-colors ${
              statusFilter === st
                ? 'bg-espresso text-gold border-espresso'
                : 'bg-white text-espresso border-gold/30 hover:bg-beige/50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="bg-white border border-gold/30 rounded-sm shadow-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-beige/40 border-b border-gold/25 text-xs uppercase tracking-[0.14em] text-coffee">
            <tr>
              <th className="p-4">Booking</th>
              <th className="p-4">Guest Details</th>
              <th className="p-4">Date & Time</th>
              <th className="p-4">Party & Seating</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/15">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-coffee">
                  Loading reservations…
                </td>
              </tr>
            ) : reservations.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-coffee">
                  No bookings matching this status.
                </td>
              </tr>
            ) : (
              reservations.map((res) => (
                <tr key={res._id} className="hover:bg-cream/40">
                  <td className="p-4 font-semibold text-espresso">{res.bookingCode}</td>
                  <td className="p-4">
                    <p className="font-medium text-espresso">{res.fullName}</p>
                    <p className="text-xs text-coffee">
                      {res.email} · {res.phone}
                    </p>
                    {res.specialRequests && (
                      <p className="text-xs italic text-espresso/75 mt-0.5">
                        “{res.specialRequests}”
                      </p>
                    )}
                  </td>
                  <td className="p-4">
                    <span className="font-medium text-espresso block">
                      {formatDate(res.date)}
                    </span>
                    <span className="text-xs text-coffee">{res.time}</span>
                  </td>
                  <td className="p-4">
                    <span className="font-medium block">{res.guests} Guests</span>
                    <span className="text-xs text-coffee">{res.seatingPreference}</span>
                  </td>
                  <td className="p-4">
                    <StatusBadge status={res.status} />
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {res.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateStatus(res._id, 'Confirmed')}
                            aria-label={`Approve ${res.bookingCode}`}
                            className="p-2 text-emerald-700 hover:bg-emerald-50 rounded-sm"
                          >
                            <Check className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStatus(res._id, 'Rejected')}
                            aria-label={`Reject ${res.bookingCode}`}
                            className="p-2 text-red-700 hover:bg-red-50 rounded-sm"
                          >
                            <X className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                      {res.status === 'Confirmed' && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateStatus(res._id, 'Completed')}
                            aria-label={`Mark ${res.bookingCode} completed`}
                            className="p-2 text-espresso hover:bg-beige rounded-sm"
                          >
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStatus(res._id, 'Cancelled')}
                            aria-label={`Cancel ${res.bookingCode}`}
                            className="p-2 text-red-700 hover:bg-red-50 rounded-sm"
                          >
                            <Ban className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                      <select
                        aria-label={`Change status for ${res.bookingCode}`}
                        value={res.status}
                        onChange={(e) => updateStatus(res._id, e.target.value)}
                        className="px-2 py-1.5 bg-cream border border-espresso/20 rounded-sm text-xs"
                      >
                        {RES_STATUSES.filter((s) => s !== 'All').map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
