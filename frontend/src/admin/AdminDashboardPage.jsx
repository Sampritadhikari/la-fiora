import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Clock,
  CheckCircle2,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import api, { resolveMediaUrl } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { formatINR, formatDate } from '../utils/formatters';

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [dailySeries, setDailySeries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/admin/dashboard'), api.get('/admin/revenue')])
      .then(([dashRes, revRes]) => {
        if (!active) return;
        setDashboard(dashRes.data);
        setDailySeries(revRes.data?.dailySeries || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="font-serif text-3xl font-semibold text-espresso">
          Dashboard Overview
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-28 bg-white rounded-sm border border-gold/25 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const stats = dashboard?.stats || {};
  const maxRevenue = Math.max(...dailySeries.map((d) => d.revenue), 100);

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatINR(stats.totalRevenue || 0),
      icon: IndianRupee,
      accent: 'bg-espresso text-gold',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders ?? 0,
      icon: ShoppingBag,
      accent: 'bg-beige text-espresso',
    },
    {
      label: 'Total Customers',
      value: stats.totalCustomers ?? 0,
      icon: Users,
      accent: 'bg-beige text-espresso',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingOrders ?? 0,
      icon: Clock,
      accent: 'bg-amber-100 text-amber-900',
    },
    {
      label: 'Completed Orders',
      value: stats.completedOrders ?? 0,
      icon: CheckCircle2,
      accent: 'bg-emerald-100 text-emerald-900',
    },
    {
      label: 'Active Reservations',
      value: stats.activeReservations ?? 0,
      icon: Calendar,
      accent: 'bg-beige text-espresso',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso">
            Dashboard Overview
          </h1>
          <p className="text-sm text-coffee mt-1">
            Live metrics aggregated directly from MongoDB orders, reservations, and guests.
          </p>
        </div>
        <Link
          to="/admin/orders"
          className="px-4 py-2.5 bg-espresso text-cream text-xs uppercase tracking-[0.16em] rounded-sm hover:bg-coffee transition-colors"
        >
          Manage Orders
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.label}
              className="bg-white border border-gold/30 rounded-sm p-5 shadow-card flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-coffee font-medium">
                  {card.label}
                </p>
                <p className="font-serif text-3xl font-semibold text-espresso mt-1">
                  {card.value}
                </p>
              </div>
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${card.accent}`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
            </article>
          );
        })}
      </div>

      {/* Revenue Chart + Popular Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-gold/30 rounded-sm p-6 shadow-card space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-espresso">
                7-Day Revenue Pulse
              </h2>
              <p className="text-xs text-coffee">Daily order revenue (INR)</p>
            </div>
            <TrendingUp className="w-5 h-5 text-gold" aria-hidden="true" />
          </div>

          <div
            className="h-60 flex items-end justify-between gap-2 sm:gap-4 pt-6 border-b border-gold/25 pb-2"
            role="img"
            aria-label="Bar chart showing daily cafe revenue for the past 7 days"
          >
            {dailySeries.map((day) => {
              const heightPct = day.revenue > 0 ? Math.max(8, Math.round((day.revenue / maxRevenue) * 100)) : 4;
              return (
                <div
                  key={day.date}
                  className="flex-1 flex flex-col items-center justify-end h-full gap-2 group"
                >
                  <span className="text-[11px] font-medium text-espresso opacity-85">
                    {day.revenue > 0 ? formatINR(day.revenue) : '₹0'}
                  </span>
                  <div className="w-full max-w-[44px] flex-1 flex items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-sm transition-all ${
                        day.revenue > 0 ? 'bg-espresso group-hover:bg-coffee' : 'bg-beige'
                      }`}
                    />
                  </div>
                  <span className="text-[11px] text-coffee text-center whitespace-nowrap">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-gold/30 rounded-sm p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Popular Creations
            </h2>
            <Link
              to="/admin/products"
              className="text-xs uppercase tracking-[0.14em] text-coffee underline hover:text-espresso"
            >
              All Products
            </Link>
          </div>

          {(dashboard?.popularProducts || []).length === 0 ? (
            <p className="text-sm text-coffee">No order items recorded yet.</p>
          ) : (
            <ul className="space-y-3">
              {dashboard.popularProducts.map((item) => (
                <li
                  key={item._id || item.name}
                  className="flex items-center gap-3 p-2.5 bg-cream/60 border border-gold/20 rounded-sm"
                >
                  <img
                    src={resolveMediaUrl(item.image)}
                    alt={item.name}
                    className="w-12 h-12 object-cover rounded-sm shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-espresso truncate">{item.name}</p>
                    <p className="text-xs text-coffee">{item.totalSold} sold</p>
                  </div>
                  <span className="font-serif text-lg font-semibold text-espresso">
                    {formatINR(item.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recent Orders & Recent Reservations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-gold/30 rounded-sm p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-espresso">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="text-xs uppercase tracking-[0.14em] text-coffee underline hover:text-espresso"
            >
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-gold/25 text-xs uppercase tracking-[0.12em] text-coffee">
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Guest</th>
                  <th className="py-2 pr-3">Total</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/15">
                {(dashboard?.recentOrders || []).map((ord) => (
                  <tr key={ord._id}>
                    <td className="py-3 pr-3 font-medium text-espresso">{ord.orderNumber}</td>
                    <td className="py-3 pr-3 text-espresso/80">{ord.customerName}</td>
                    <td className="py-3 pr-3 font-medium">{formatINR(ord.totalAmount)}</td>
                    <td className="py-3">
                      <StatusBadge status={ord.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white border border-gold/30 rounded-sm p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Recent Reservations
            </h2>
            <Link
              to="/admin/reservations"
              className="text-xs uppercase tracking-[0.14em] text-coffee underline hover:text-espresso"
            >
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-gold/25 text-xs uppercase tracking-[0.12em] text-coffee">
                  <th className="py-2 pr-3">Guest</th>
                  <th className="py-2 pr-3">Date & Time</th>
                  <th className="py-2 pr-3">Guests</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/15">
                {(dashboard?.recentReservations || []).map((res) => (
                  <tr key={res._id}>
                    <td className="py-3 pr-3 font-medium text-espresso">{res.fullName}</td>
                    <td className="py-3 pr-3 text-espresso/80">
                      {formatDate(res.date)} · {res.time}
                    </td>
                    <td className="py-3 pr-3">{res.guests}</td>
                    <td className="py-3">
                      <StatusBadge status={res.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
