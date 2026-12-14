import { useState, useEffect } from 'react';
import { Eye, Search } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import ModalDialog from '../components/ModalDialog';
import StatusBadge from '../components/StatusBadge';
import { formatINR, formatDate } from '../utils/formatters';

export default function AdminCustomersPage() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    api
      .get('/admin/customers')
      .then((res) => setCustomers(res.data || []))
      .catch(() => showToast('Failed to load customers.', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const openProfile = async (customerId) => {
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      const { data } = await api.get(`/admin/customers/${customerId}`);
      setDetailData(data);
    } catch {
      showToast('Could not fetch customer history.', 'error');
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const filtered = customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.phone || '').includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-espresso">
          Customer Management
        </h1>
        <p className="text-sm text-coffee">
          View registered salon guests, total spend, and complete order history.
        </p>
      </div>

      <div className="bg-white border border-gold/30 rounded-sm p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-coffee absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by guest name, email, or phone…"
            aria-label="Search customers"
            className="w-full pl-9 pr-4 py-2 bg-cream/60 border border-espresso/20 rounded-sm text-sm min-h-[42px]"
          />
        </div>
      </div>

      <div className="bg-white border border-gold/30 rounded-sm shadow-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-beige/40 border-b border-gold/25 text-xs uppercase tracking-[0.14em] text-coffee">
            <tr>
              <th className="p-4">Guest</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Joined</th>
              <th className="p-4">Orders</th>
              <th className="p-4">Reservations</th>
              <th className="p-4">Total Spent</th>
              <th className="p-4 text-right">Profile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/15">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-coffee">
                  Loading customers…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-coffee">
                  No matching customers found.
                </td>
              </tr>
            ) : (
              filtered.map((cust) => (
                <tr key={cust._id} className="hover:bg-cream/40">
                  <td className="p-4 font-semibold text-espresso">{cust.name}</td>
                  <td className="p-4">
                    <p className="text-espresso">{cust.email}</p>
                    <p className="text-xs text-coffee">{cust.phone || 'No phone'}</p>
                  </td>
                  <td className="p-4 text-coffee">{formatDate(cust.createdAt)}</td>
                  <td className="p-4 font-medium">{cust.orderCount}</td>
                  <td className="p-4 font-medium">{cust.reservationCount}</td>
                  <td className="p-4 font-serif text-lg font-semibold text-espresso">
                    {formatINR(cust.totalSpent)}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => openProfile(cust._id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-espresso/30 text-xs uppercase tracking-wider rounded-sm hover:bg-espresso hover:text-cream transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>History</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ModalDialog
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={detailData?.customer?.name || 'Guest Profile'}
        maxWidthClass="max-w-3xl"
      >
        {detailLoading || !detailData ? (
          <p className="text-sm text-coffee">Loading customer profile…</p>
        ) : (
          <div className="space-y-6 text-sm">
            <div className="p-4 bg-white border border-gold/25 rounded-sm space-y-1">
              <p>
                <strong>Email:</strong> {detailData.customer.email}
              </p>
              <p>
                <strong>Phone:</strong> {detailData.customer.phone || '—'}
              </p>
              <p>
                <strong>Address:</strong> {detailData.customer.address || '—'}
              </p>
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-espresso mb-2">
                Order History ({detailData.orders.length})
              </h2>
              {detailData.orders.length === 0 ? (
                <p className="text-coffee">No orders yet.</p>
              ) : (
                <ul className="space-y-2">
                  {detailData.orders.map((ord) => (
                    <li
                      key={ord._id}
                      className="p-3 bg-white border border-gold/20 rounded-sm flex flex-wrap justify-between items-center gap-2"
                    >
                      <div>
                        <span className="font-semibold text-espresso">{ord.orderNumber}</span>
                        <span className="text-xs text-coffee ml-2">
                          {formatDate(ord.createdAt)} · {ord.items.length} line(s)
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={ord.status} />
                        <span className="font-semibold">{formatINR(ord.totalAmount)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-espresso mb-2">
                Reservations ({detailData.reservations.length})
              </h2>
              {detailData.reservations.length === 0 ? (
                <p className="text-coffee">No reservations yet.</p>
              ) : (
                <ul className="space-y-2">
                  {detailData.reservations.map((res) => (
                    <li
                      key={res._id}
                      className="p-3 bg-white border border-gold/20 rounded-sm flex justify-between items-center"
                    >
                      <span>
                        <strong>{res.bookingCode}</strong> · {formatDate(res.date)} at{' '}
                        {res.time} ({res.guests} guests)
                      </span>
                      <StatusBadge status={res.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
